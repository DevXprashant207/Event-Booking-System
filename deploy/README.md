# AWS production deployment runbook

## Current architecture

Region `ap-south-1`, account `392815852487`; existing ARM64 Ubuntu 24.04 EC2 `i-03afc6504b94b5a5b` (`event-booking-production`, `t4g.small`), deployment root `/opt/event-booking`, persistent EBS mount `/data`, and existing S3 bucket `event-booking-db-backups-prashant207`. Public traffic reaches Nginx on ports 80/443. Nginx serves the React build and proxies same-origin `/api/*` to Express. Nginx joins a bridge edge network and the private internal network; backend, migration, and PostgreSQL join only the private network. Backend and PostgreSQL have no host-published ports. PostgreSQL bind storage must be an already verified directory on `/data`.

GitHub Actions runs backend/frontend checks and an isolated production Compose smoke test for pull requests, pushes to `main`, and manual runs. Container validation parses the AWS Nginx configuration and builds all three ARM64 images without publishing or using AWS credentials. **Pushes to `main` run checks only and never deploy.** Manual `workflow_dispatch` performs CI and read-only OIDC/SSM preflight by default; production deployment is gated by `confirm_deploy=true`. The deploy job uses short-lived GitHub OIDC credentials, publishes unique release tags to immutable ECR repositories, deploys exact image digests through SSM Run Command, waits for completion, and verifies health. Deployment runs `prisma migrate deploy`, never production seed/reset commands, and keeps application rollback separate from schema recovery. The successful recorded run is referenced in `TEST_REPORT.md`; no workflow was run as part of this compliance update.

## GitHub repository configuration

Existing repository variables required by `.github/workflows/ci.yml`:

| Variable | Value |
| --- | --- |
| `AWS_ACCOUNT_ID` | `392815852487` |
| `AWS_REGION` | `ap-south-1` |
| `AWS_ROLE_ARN` | `arn:aws:iam::392815852487:role/event-booking-github-actions-role` |
| `EC2_INSTANCE_ID` | `i-03afc6504b94b5a5b` |
| `ECR_BACKEND_REPOSITORY` | `event-booking/backend` |
| `ECR_FRONTEND_REPOSITORY` | `event-booking/frontend` |
| `ECR_MIGRATION_REPOSITORY` | `event-booking/migration` |

The current workflow intentionally relies on the existing OIDC trust for the protected `main` branch and does not set a GitHub Environment, because an environment changes the OIDC `sub` claim. Pushes to `main` run CI only. A manual run with `confirm_deploy=false` executes CI, image validation, OIDC identity verification, and read-only SSM preflight; `confirm_deploy=true` enables the deploy job after all checks pass. If adding a required-reviewer GitHub Environment, update and verify the OIDC trust to allow the exact `environment:production` subject before adding `environment: production` to the job. Do not store AWS access keys, SSH keys, application secrets, or database passwords in GitHub variables.

## EC2 one-time prerequisites

Do this through SSM after approval. Do not format, delete, or replace EBS data. First inspect `findmnt /data`, `df -h /data`, `ls -la /data`, current Compose files and current PostgreSQL container mounts. Set `APP_DB_DATA_DIR` only to the verified existing production data directory; if no production database exists, create a new empty directory under `/data` only after confirming the intended layout. The deploy script refuses an unmounted `/data`, a database path outside `/data`, or a missing database path.

Install and verify AWS CLI, Docker Engine, Compose v2, `curl`, and SSM Agent. Configure `/etc/event-booking/compose.env` root-owned mode `0600`, containing only Compose path/port settings:

```dotenv
APP_ENV_FILE=/etc/event-booking/production.env
APP_DB_DATA_DIR=/data/VERIFIED_EXISTING_DATABASE_PATH
APP_DB_PASSWORD_FILE=/etc/event-booking/db-password
APP_TLS_DIR=/etc/event-booking/tls
APP_ACME_DIR=/var/www/acme
APP_HTTP_PORT=80
APP_HTTPS_PORT=443
BACKUP_S3_BUCKET=event-booking-db-backups-prashant207
```

The paths above are examples except the verified deployment root and EBS mount. Confirm the database path against the live host before writing the file. Configure `/etc/event-booking/production.env` with a unique `JWT_SECRET`, a URL-encoded database password in `DATABASE_URL` targeting `db:5432/event_booking`, and the deployed `FRONTEND_URL`. Resolve secrets at runtime using the approved AWS Secrets Manager mechanism; never place resolved values in Git, command output, or workflow logs. Keep secret files root-owned mode `0600`; do not print them. The database password file must match the password in `DATABASE_URL`. Google OAuth and payment APIs are deferred; production must not be seeded on deployment.

TLS files must exist as `fullchain.pem` and `privkey.pem` beneath `APP_TLS_DIR`. Configure DNS to the instance public IP and obtain/renew the certificate before the first HTTPS health check. The security group should allow only TCP 80/443 inbound; never open 3000 or 5432. AWS Compose publishes Nginx only. Confirm the live filesystem layout and TLS/domain before dispatching deployment.

## IAM permissions to verify

The live role documents were read with the `event-booking` profile after the reported policy updates. The GitHub role has ECR push, S3 release-bundle upload, and SSM command/status permissions. Minimum GitHub OIDC role permissions:

- `ecr:GetAuthorizationToken` on `*` and ECR layer upload/check/complete plus `ecr:PutImage` scoped to the three repository ARNs.
- `s3:PutObject` scoped to `arn:aws:s3:::event-booking-db-backups-prashant207/releases/*`.
- `ssm:SendCommand` restricted to `AWS-RunShellScript` and the exact production instance; `ssm:GetCommandInvocation` for command status (AWS authorization may require `Resource: *` for status retrieval).
- No permanent AWS credentials, secret reads, broad `ec2:*`, IAM administration, or `AdministratorAccess`.

The EC2 role has ECR pull, S3 release read and backup read/write, scoped Secrets Manager `GetSecretValue` for the database password and JWT secret, and SSM managed-instance permissions. Exact deployed secret values and host secret-file contents/modes are not documented here. A previous read-only SSM preflight confirmed `/data` is mounted, `/data/postgres` exists, and Docker is ARM64. Do not reset or replace the database directory. Keep SSM `SendCommand` tightly scoped because it is root-equivalent. See [AWS Run Command IAM guidance](https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command-setting-up.html) and [GitHub OIDC role guidance](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html).

## Deployment and verification

1. Push reviewed changes to `main` only with owner approval. A push runs CI and container validation and cannot deploy.
2. In **Actions → CI → Run workflow**, use `confirm_deploy=false` for CI plus OIDC and read-only SSM preflight. Confirm all checks pass before separately approving a production run with `confirm_deploy=true`.
3. For a deployment, review the SSM command result, migrations, container health and release record. The deployment script takes a database backup before migrations; it does not seed or reset production.
4. Verify the public frontend and `/ready`, secure cookie flags, container health, and that only Nginx publishes host ports. Avoid test bookings against production unless an approved smoke-test account and cleanup plan are in place.

## Existing isolated local production verification

The existing Phase 2 verifier uses its own Compose project, ephemeral PostgreSQL storage and test-only TLS/credentials. It does not touch development volumes:

```sh
./deploy/verify-local.sh start
./deploy/verify-local.sh smoke
./deploy/verify-local.sh status
curl -k -f https://localhost:8443/ready
./deploy/verify-local.sh stop
```

The local release helper `deploy/release.sh` is for its existing local image/tag workflow. The AWS pipeline uses `deploy/deploy-ec2.sh` and immutable ECR digests instead.

## Backup and recovery

Every deploy takes a PostgreSQL custom-format dump before running migrations, validates it using `pg_restore --list` in the PostgreSQL container, uploads it to `s3://event-booking-db-backups-prashant207/backups/`, then removes the temporary local dump. `deploy/backup-db.sh` provides the same verified dump/upload flow for a root-owned systemd timer. Install a nightly timer only after checking the bucket lifecycle/retention policy and running a restore drill. Confirm S3 default encryption before the first backup; the scripts use that bucket policy and do not override its encryption mode. Verify backup object age and size before treating it as recoverable.

After verification and approval, install the script from the current release and schedule it nightly (example UTC schedule):

```ini
# /etc/systemd/system/event-booking-backup.service
[Unit]
Description=Back up Event Booking PostgreSQL to S3
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
User=root
ExecStart=/opt/event-booking/current/deploy/backup-db.sh
```

```ini
# /etc/systemd/system/event-booking-backup.timer
[Unit]
Description=Nightly Event Booking PostgreSQL backup

[Timer]
OnCalendar=*-*-* 02:00:00 UTC
Persistent=true

[Install]
WantedBy=timers.target
```

Then run `systemctl daemon-reload`, `systemctl enable --now event-booking-backup.timer`, and after the first scheduled run `systemctl status event-booking-backup.timer` plus `journalctl -u event-booking-backup.service`. Do not enable the timer until `/data`, Compose env, AWS instance-role S3 access, encryption and retention are confirmed.

Restore drill / recovery: stop application writes, select a verified backup key, download it to a protected temporary path, restore into a separate PostgreSQL database or a recovered EBS-backed PostgreSQL instance, verify schema and representative rows, then point the app only after explicit recovery approval. Never use `prisma migrate reset` or overwrite the live data directory. Retain EBS snapshots as an additional host recovery measure, not the only database backup.

## Application rollback and migration failure

On a failed readiness check after a successful migration, the deployment script restores the previous backend/frontend image digests and reports that the schema may be newer. It does not reverse migrations. For manual rollback, run via SSM:

```sh
bash /opt/event-booking/current/deploy/rollback-ec2.sh
```

The current bundle path in `/opt/event-booking/current` follows the successful release. Before the first manually approved deployment, no previous app image exists to restore. A migration failure stops before app replacement. Inspect the migration error and backup object; prepare a forward migration or restore a backup into a separate verified database and follow the recovery plan. Never automatically migrate backward.

## Operations and troubleshooting

On EC2, load `/etc/event-booking/compose.env` in a protected root shell and use its paths without printing secret values:

```sh
docker compose --env-file /etc/event-booking/compose.env -f /opt/event-booking/current/compose.production.yml -f /opt/event-booking/current/compose.aws.yml ps
docker compose --env-file /etc/event-booking/compose.env -f /opt/event-booking/current/compose.production.yml -f /opt/event-booking/current/compose.aws.yml logs --tail=100 backend web db
docker stats --no-stream
df -h / /data
findmnt /data
curl -kfsS https://127.0.0.1/ready
```

If GitHub cannot assume the role, inspect the OIDC trust subject and `id-token: write` on the deploy job. ECR failures indicate push/pull policy, account/region, immutable-tag, or registry issues. SSM must show the instance Online and the GitHub role must have scoped `SendCommand`/status permissions. If migration fails, preserve both database and backup; inspect `docker compose logs migrate`. If HTTPS fails, verify cert paths/permissions, DNS, security group, and Nginx logs. Check `/data` before any Docker restart; Docker depends on this mount. Keep sufficient free disk for new image layers and backups. The `t4g.small` has 2 GiB RAM; watch `docker stats`, host memory and OOM logs during builds/deployments and resize only with explicit approval. Compose memory ceilings total about 1.6 GiB across backend, PostgreSQL, Nginx and migration, leaving nominal headroom for host services; this is a limit, not observed usage, so monitor OOM events.

## AWS usage and later work

Existing resources: one `t4g.small` EC2, EBS-backed `/data`, three immutable ECR repositories, S3 backup bucket, OIDC role, instance role, security group and public IP. CI builds Linux/ARM64 images; ECR stores release images; one EC2 runs Nginx, backend and PostgreSQL; EBS persists data and S3 stores dumps/release bundles. Monthly cost depends on current EBS size/type, public IPv4, ECR storage, S3 retention/requests, transfer, snapshots, logs and credit eligibility. Check Cost Explorer/Billing before launch; do not assume the $100 credits cover every service. No AWS resources were provisioned by this change.

The currently documented smoke endpoint is `https://13.206.252.231`. The deployment uses secure HTTP-only cookies and must not disable TLS redirects or cookie security. The IP TLS certificate is self-signed, so browsers will not establish a trusted identity until a CA certificate is installed; do not describe it as publicly trusted HTTPS. Domain/Let's Encrypt work is outside this deployment runbook's current verified state. Google OAuth activation remains deferred; payment APIs are intentionally unimplemented. The single EC2 instance is an availability boundary. Monitor memory on `t4g.small` and use the existing backup/rollback procedures.
