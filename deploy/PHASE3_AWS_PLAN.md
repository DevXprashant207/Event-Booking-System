# Phase 3 AWS production deployment plan

This plan uses the AWS resources already supplied for the project; it does not recreate infrastructure. Do not perform any AWS write or deploy until the owner approves the first release. Region is `ap-south-1` and account `392815852487`.

## Existing resources to retain

| Resource | Supplied configuration |
| --- | --- |
| EC2 | `event-booking-production`, `i-03afc6504b94b5a5b`, ARM64 Ubuntu 24.04 `t4g.small`, public IP `13.206.252.231` |
| Host paths | `/opt/event-booking`; persistent EBS mounted at `/data` |
| EC2 role/security | `event-booking-ec2-role`; `event-booking-sg` |
| Backups | S3 bucket `event-booking-db-backups-prashant207` |
| ECR | `event-booking/backend`, `event-booking/frontend`, `event-booking/migration`; immutable tags |
| GitHub OIDC | `event-booking-github-actions-role`; trust limited to this repository's `main` branch |

Read-only verification using AWS CLI profile `event-booking` on 2026-12-13 confirmed the EC2, EBS attachment, security group, SSM managed-node status, ECR repository settings, S3 bucket controls and both role policies. No AWS resource or policy was changed. The EC2 filesystem mount and host files remain unverified: the read-only SSM invocation record returned `StatusDetails=AccessDenied`, `ResponseCode=-1`, and empty stdout/stderr. Billing/credit eligibility and TLS/domain state were not checked.

### Live configuration findings

- EC2 is `running`, `t4g.small`, `arm64`, Ubuntu 24.04 (AMI `ami-0472181672c26a549`), public IP `13.206.252.231`. Both EC2 and system status checks are `ok`. IMDSv2 is required (`HttpTokens=required`, hop limit 1).
- EC2 API termination protection is enabled. CPU credit mode is `standard`. No Elastic IP is associated with the instance; the current public IPv4 should be treated as replaceable on stop/start, so DNS/TLS needs a stable-IP decision before production.
- Attached EBS: 20 GiB root gp3 and 20 GiB data gp3, both encrypted with the same customer-managed KMS key. Root has `DeleteOnTermination=true`; data volume `vol-02765b95ccd75d8db` has `DeleteOnTermination=false`. No EBS snapshots were returned for these two volume IDs. The `/data` mount path and free space on the host are unverified.
- Security group inbound is 80 and 443 from `0.0.0.0/0`, plus SSH 22 from `106.210.38.54/32`; there is no inbound 3000/5432. Egress is all protocols to `0.0.0.0/0`. SSH is narrower than public but conflicts with the stated SSM-only administration design; remove only after SSM access is confirmed.
- SSM reports the instance `Online` (Ubuntu 24.04, agent 3.3.4793.0). The Run Command request was accepted but its invocation later returned `AccessDenied`; no host command output was returned, so do not infer the `/data` layout from Online status.
- All three ECR repositories exist, use immutable tags and AES256 encryption. `scanOnPush=false`; registry scan mode is `BASIC` with no scan-on-push rules. No lifecycle policy exists for any of the three repositories, and all three currently have no images.
- S3 bucket is in `ap-south-1`, Block Public Access has all four flags enabled, versioning is `Enabled`, default encryption is SSE-S3/AES256, and ownership is `BucketOwnerEnforced`. No bucket policy or lifecycle configuration exists. Recursive listings returned no objects in `releases/` or `backups/`.
- The GitHub OIDC trust exactly requires `aud=sts.amazonaws.com` and `sub=repo:DevXprashant207/Event-Booking-System:ref:refs/heads/main`. Its inline policy already permits ECR push, SSM send-command to the specified EC2 instance/document, and invocation status queries region-conditioned to `ap-south-1`; it does **not** permit S3 release upload.
- The EC2 role has the supplied ECR pull and SSM managed policy. Its current S3 object permission is `GetObject` and `PutObject` on the entire bucket object namespace (`bucket/*`), not prefix-scoped; it has no `secretsmanager:GetSecretValue`. A Secrets Manager name filter for `event-booking` returned no matching secret metadata. No secret values were requested.

## Runtime and release flow

```text
Internet :80/:443 -> Nginx (public edge) -> React SPA
                                      \-> /api/* -> Express backend
Express <-> PostgreSQL
GitHub main -> CI -> OIDC -> ECR (ARM64 immutable tags) -> S3 release bundle -> SSM -> EC2 Compose
PostgreSQL dump -> S3 backups
```

The Compose network is internal, with no backend or PostgreSQL host ports. PostgreSQL persists at a verified existing directory under `/data`; production scripts refuse to continue unless `/data` is mounted and the configured database path exists on that mount. Nginx requires a real certificate before the production health check. The workflow uses image digests for deploy/rollback, unique tags for immutable repository compliance, and runs migrations only after a pre-migration S3 backup. Database down-migrations are never automatic; production seeding is excluded.

## CI/CD configuration

`.github/workflows/ci.yml` runs dependency install, Prisma generation/migrations, backend lint/build/Jest against PostgreSQL, then frontend lint/Vitest/build. Its separate container-validation job starts the isolated Compose production stack, runs end-to-end smoke including secure cookies and booking/cancellation, checks AWS Nginx syntax, then validates all three ARM64 images without publishing. Both jobs run for PRs, `main`, and manual dispatch. **Pushes to `main` run CI only and never deploy.** Deployment is only available through `workflow_dispatch` on `main` with `confirm_deploy=true`, after both CI jobs succeed. Deploy has its own `id-token: write` and non-cancelling concurrency. It relies on the existing main-branch OIDC subject; adding a GitHub Environment would change the subject and requires an explicitly updated/verified trust condition first. ARM64 images are pushed using a unique SHA/run/attempt tag; outputs' digests are passed to the SSM host script. SSM command status is polled and must report `Success`, followed by public HTTPS health probes.

Existing GitHub repository variables: `AWS_ACCOUNT_ID`, `AWS_REGION`, `AWS_ROLE_ARN`, `EC2_INSTANCE_ID`, and `ECR_BACKEND_REPOSITORY`, `ECR_FRONTEND_REPOSITORY`, `ECR_MIGRATION_REPOSITORY`. Set ECR repository values exactly to the supplied full names. No additional GitHub variables are required: the existing bucket name is set in the workflow. No long-lived keys or application secrets are used by GitHub.

### Least-privilege IAM changes needed before the workflow can deploy

GitHub OIDC role expected minimum:

- `ecr:GetAuthorizationToken` on `*`; `ecr:BatchCheckLayerAvailability`, `ecr:InitiateLayerUpload`, `ecr:UploadLayerPart`, `ecr:CompleteLayerUpload`, `ecr:PutImage` scoped to the three repository ARNs.
- **Missing:** `s3:PutObject` on `arn:aws:s3:::event-booking-db-backups-prashant207/releases/*` for the GitHub OIDC role's bundle upload.
- `ssm:SendCommand` restricted to `AWS-RunShellScript` and the specified EC2 instance; `ssm:GetCommandInvocation` for completion (possibly `Resource: *` where required by AWS authorization).
- OIDC trust conditions require `aud=sts.amazonaws.com` and the exact repository/main subject. No IAM, broad EC2, secret-read or AdministratorAccess permissions.

Add this statement to the existing GitHub inline policy `event-booking-github-actions-rolePolicy`:

```json
{
  "Sid": "UploadEventBookingReleaseBundle",
  "Effect": "Allow",
  "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::event-booking-db-backups-prashant207/releases/*"
}
```

EC2 role expected minimum:

- ECR pull (`ecr:GetAuthorizationToken` on `*`; `ecr:BatchGetImage`, `ecr:GetDownloadUrlForLayer`, `ecr:BatchCheckLayerAvailability` on the three repos). The current EC2 resource ARN is `repository/event-booking/*`; tighten it to the three exact repo ARNs in the table if no other Event Booking repositories are intended.
- It already has functional `s3:GetObject`/`PutObject` access, but scope it by replacing its current `bucket/*` object statement with `GetObject` on `arn:aws:s3:::event-booking-db-backups-prashant207/releases/*` and `GetObject` plus `PutObject` on `arn:aws:s3:::event-booking-db-backups-prashant207/backups/*`. Keep `ListBucket` only if host operations need it; if retained, restrict its `s3:prefix` condition to `releases/*` and `backups/*`.

Replace the broad existing EC2 object-action statement with these statements (retain bucket-level statements only as needed):

```json
[
  {
    "Sid": "ReadEventBookingReleaseBundles",
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::event-booking-db-backups-prashant207/releases/*"
  },
  {
    "Sid": "ManageEventBookingDatabaseBackups",
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::event-booking-db-backups-prashant207/backups/*"
  }
]
```

- **Missing:** `secretsmanager:GetSecretValue` for the runtime-resolved app secrets. If using separate production secrets with names `event-booking/production/db-password` and `event-booking/production/jwt-secret`, add:

```json
{
  "Sid": "ReadEventBookingRuntimeSecrets",
  "Effect": "Allow",
  "Action": "secretsmanager:GetSecretValue",
  "Resource": [
    "arn:aws:secretsmanager:ap-south-1:392815852487:secret:event-booking/production/db-password-*",
    "arn:aws:secretsmanager:ap-south-1:392815852487:secret:event-booking/production/jwt-secret-*"
  ]
}
```

  Resolve only the required JSON keys with `asm-exec` dynamic references. Add `kms:Decrypt` only if those secrets use a customer-managed key, scoped to the exact key ARN and Secrets Manager via-service; the key ARN is not known and must not be guessed. The EBS KMS key is not automatically the Secrets Manager key.
- Existing SSM managed instance policy and any already-approved logging permissions. Do not grant the app role access to GitHub or deployment credentials.

The inline policy documents and trust conditions were read successfully. Do not apply these additions without approval. The GitHub job will otherwise fail when uploading the bundle; EC2 deployment cannot resolve the planned secrets until its missing secret read is addressed or approved protected env files are already provisioned on-host.

## Storage, secrets, HTTPS and recovery prerequisites

Before first deployment, use SSM to inspect `findmnt /data`, `df -h /data`, `ls -la /data`, current Compose mounts, and PostgreSQL's current data directory. Preserve existing contents and select `APP_DB_DATA_DIR` only after confirming it is the correct existing production database path. Never format or reset the EBS volume. Set protected root-owned mode-0600 files `/etc/event-booking/compose.env`, `production.env`, and `db-password`. Compose config contains paths only. App env holds `DATABASE_URL` for `db:5432/event_booking`, strong `JWT_SECRET`, production mode, and final `FRONTEND_URL`; database password file must match the connection URL. Do not include production seed credentials in GitHub.

S3 Block Public Access, SSE-S3 encryption, versioning and ownership controls are verified. There is no lifecycle policy and no release/backup object yet. Add retention rules for release bundles, database backups, and ECR images before they accumulate; retain enough immutable releases for rollback. Each release migration creates a custom-format `pg_dump`, validates its archive, then uploads under `backups/`. Install `deploy/backup-db.sh` under a root-owned nightly systemd timer only after checking retention and conducting an isolated restore drill. No EBS snapshots were found for the attached volumes. Check disk and RAM during image pull/build; this host has 2 GiB RAM and is a single point of failure.

Set DNS to the supplied public endpoint and provision/renew HTTPS certificate files outside Git at the configured TLS path before enabling deployment. The live security group correctly has no 3000/5432 ingress, but it also allows SSH 22 from `106.210.38.54/32`; review and remove after SSM administration is proven. Domain, TLS renewal, backup retention/restore, CloudWatch disk/memory alarms, `/data` mount and host Compose state remain unverified.

## Cost estimate and credits

Two Secrets Manager secrets add about `$0.80/month` plus API requests at the published standard rate; one combined JSON secret would be about `$0.40/month`, at the cost of coarser access/rotation. IAM statements and S3 lifecycle configuration have no direct setup charge; lifecycle transitions/requests can incur charges. Basic ECR scanning is the low-cost option; Enhanced scanning via Inspector is billed separately. Three image repositories currently have no images; immutable releases will increase ECR storage unless lifecycle retention is added. The current EC2 has 40 GiB total gp3 (20 GiB root + 20 GiB data) and one public IPv4. Check Cost Explorer/credits and calculate current EBS, compute, IPv4, S3 storage/requests, and ECR image storage before estimating the total. AWS publishes Secrets Manager rates at `$0.40/secret-month` plus `$0.05/10,000 API calls`; recheck rates and credit eligibility before launch. [Secrets Manager pricing](https://aws.amazon.com/secrets-manager/pricing/), [ECR pricing](https://aws.amazon.com/ecr/pricing/), [S3 lifecycle FAQs](https://aws.amazon.com/s3/faqs/).

## Exact first-deployment steps

1. In AWS Console select Mumbai and confirm the target instance, EC2 role, ECR repos, S3 policy/encryption/retention, OIDC role policy, SSM Online status, `/data` mount and database path. Do not create replacements for existing resources.
2. In Billing, check current spend and `$100` credit expiry/eligible services. Review EBS/ECR/S3/public IPv4 charges and set a budget alert. Stop if the expected spend is not acceptable.
3. Confirm the supplied repository variables exactly match the table in `deploy/README.md`. Do not attach a GitHub Environment unless the OIDC trust is updated to match its environment subject; the current trust is for the `main` ref.
4. Resolve the observed SSM `AccessDenied` invocation status before relying on SSM for host checks/deploy. Through a successful read-only SSM session, inspect the `/data` filesystem, current PostgreSQL mount, secret-file names/modes, Compose state and TLS files without printing values. Retain `/data` unchanged. Check EC2 role ECR pull and S3 release read/backup write access.
5. Run CI on `main` and wait for all checks. A push alone cannot deploy. After explicit approval, manually run `CI`, branch `main`, input `confirm_deploy=true`. Review ECR image digests and SSM command status.
6. After SSM reports success, verify `https://<domain>/ready`, Nginx/API routing, cookie flags and login/session behavior; inspect container health, memory/disk, release state and backup object. Run no destructive or synthetic booking against real data without a separate approved test plan.
7. Configure a nightly backup timer, S3 lifecycle retention, restore drill, and alarms after validating the actual recovery objective. Configure branch protection required CI checks after the first successful workflow run.

## Deferred and known risks

Payment APIs and Google OAuth are intentionally deferred; neither is implemented by these deployment changes. One EC2 instance and colocated database have no high availability. Image/application rollback cannot reverse a successful database migration. No Docker production stack or live AWS deployment was executed from this session; first GitHub workflow and SSM run must prove build, IAM and runtime behavior before treating deployment as verified.
