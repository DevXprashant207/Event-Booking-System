# Test Report

## Phase 1 verification resumed: 2026-12-13

- Docker Desktop daemon reachable (`docker info`); 18 GiB free on the workspace volume.
- Existing `event-booking-postgres` and `event-booking-postgres-test` containers are healthy, accepting connections, and bound to host ports 5432 and 5433 respectively. No competing listener was found on either port.
- Both databases have `0001_init` and `0002_add_checks` applied. `prisma migrate status` reports the schema up to date in each; `users`, `events`, and `bookings` tables are present.
- Backend: `npm test -- --watchman=false` with `DATABASE_URL_TEST` on port 5433 passed **12 suites / 80 tests**, including integration and security tests. `npm run build` and `npm run lint` passed.
- Frontend: `npm test` passed **1 file / 1 test**. `npm run build` passed with Vite's large chunk warning.
- The database containers were already running from the existing Compose project. The root Compose file recorded in their labels is no longer present; the checked-in database configuration is `Backend/docker-compose.yml`.

The `--watchman=false` flag avoids Watchman's attempt to write to a path outside the workspace sandbox. Prisma database checks and the backend test suite required access to the local Docker port outside that sandbox.

Date: 2026-12-12 (local run)

## Backend (`Backend/`)

Command:
```bash
npm test
```

Result:
- Test Suites: **12 passed, 12 total**
- Tests: **79 passed, 79 total**
- Snapshots: 0 total
- Time: ~8.5s

Suites covered (integration):
- `auth.test.ts`
- `auth.oauth.test.ts`
- `events.test.ts`
- `bookings.test.ts`
- `booking-cancellation.test.ts`
- `phase7.integration.test.ts`
- `database.test.ts`
- `env.test.ts`
- `health.test.ts`
- `server.test.ts`
- `swagger.test.ts`
- `seed.test.ts` (present in suite list)

Additional checks run:
- `npm run lint` ✅
- `npm run build` ✅

## Frontend (`frontend/`)

Command:
```bash
npm run test
```

Result:
- Test Files: **1 passed, 1 total**
- Tests: **1 passed, 1 total**
- Duration: ~1.1s

Additional checks run:
- `npm run lint` ✅ (2 warnings; no errors)
  - `src/components/layout/Navbar.tsx` set-state-in-effect warning
  - `src/hooks/useAuth.tsx` react-refresh only-export-components warning
- `npm run build` ✅ (chunk size warning for large JS bundles)

## Notes
- Backend full suite is passing after updating OAuth callback tests to match cookie+redirect flow.
- Frontend currently has minimal automated test coverage (smoke test) and should be expanded (component/integration/e2e) for stronger TDD evidence.

## Phase 3 deployment preparation follow-up: 2026-12-13

- Migration-only dependency image build: passed, `npm ci --omit=dev` audit 0 findings / 14 packages.
- Isolated production migration: 2 migrations found, no pending migrations. Isolated admin seed completed.
- AWS Compose overlay validation: passed (db/backend/web services); app backend and PostgreSQL have no published ports.
- Targeted env/seed tests: 2 suites, 6 tests passed.
- AWS provisioning remains unverified and unperformed. Payment APIs and Google OAuth are deferred.

## Phase 3 CI/CD implementation validation: 2026-12-13

- Backend `npm run lint`: passed.
- Backend `npm run build`: passed.
- Backend `DATABASE_URL_TEST=postgresql://postgres:postgres@localhost:5433/event_booking_test?schema=public npm test -- --watchman=false`: **12 suites / 81 tests passed** using the existing local test database.
- Frontend `npm run lint`: passed.
- Frontend `npm test`: **1 file / 1 test passed**.
- Frontend `npm run build`: passed; Vite reported the existing large-chunk warning (HeroTicketScene is about 1.1 MB before gzip).
- Bash syntax validation for `deploy/deploy-ec2.sh`, `deploy/rollback-ec2.sh`, and `deploy/backup-db.sh`: passed.
- GitHub workflow YAML parse, `git diff --check`, and AWS Compose configuration parse: passed with representative path variables.
- Docker daemon: **blocked**. `docker info` failed with permission denied connecting to `/Users/mac/.docker/run/docker.sock`; production ARM64 image builds and live Compose validation were not run.
- AWS access: **blocked**. The elevated read-only AWS caller identity check returned `InvalidClientTokenId`; no IAM policy, EC2 `/data` layout, S3 policy, or SSM execution was verified. No AWS resources were changed.
- GitHub Actions have not run. OIDC assumption, ECR pushes, S3 artifact/backup permissions, SSM command success, TLS readiness, and the remote release/rollback path remain unverified.

## Phase 3 AWS read-only verification: 2026-12-13

Read-only AWS CLI calls used profile `event-booking`; `sts get-caller-identity` confirmed `arn:aws:iam::392815852487:user/prashant-dev` in `ap-south-1`. No AWS resources or policies were modified.

- EC2 `i-03afc6504b94b5a5b`: running `t4g.small`, ARM64 Ubuntu 24.04; instance and system status checks `ok`; IMDSv2 required, hop limit 1. SSM reports Online (agent 3.3.4793.0).
- EC2 API termination protection is enabled and CPU credit mode is `standard`. No Elastic IP association was found for the instance; its current public IPv4 may change after stop/start.
- EBS root and data are each 20 GiB gp3 and encrypted. Root volume has DeleteOnTermination enabled; the data volume has it disabled. No snapshots were returned for either attached volume.
- Security group inbound: TCP 80/443 from `0.0.0.0/0`, SSH TCP 22 from `106.210.38.54/32`; no 3000/5432. Egress is all protocols to `0.0.0.0/0`.
- All three ECR repos exist, are immutable, AES256-encrypted, with scan-on-push disabled. Registry scanning is BASIC with no rules. No repo has a lifecycle policy or images.
- S3 bucket is in Mumbai, all Block Public Access flags are true, versioning is enabled, default encryption is SSE-S3/AES256, ownership is BucketOwnerEnforced. No bucket policy/lifecycle configuration exists; recursive listings of `releases/` and `backups/` returned no objects.
- GitHub OIDC trust is restricted to the exact repository `main` ref and `aud=sts.amazonaws.com`. GitHub role is missing S3 PutObject to `releases/*`. EC2 role already has broad Get/Put on bucket objects but lacks Secrets Manager GetSecretValue; no secret metadata matching `event-booking` was found. The exact scoped policy changes are documented in `deploy/PHASE3_AWS_PLAN.md`.
- Read-only SSM inspection command `a05f83f3-fb04-4941-b96d-1b9d797b03a6` completed with `Status=Failed`, `StatusDetails=AccessDenied`, `ResponseCode=-1`, and empty stdout/stderr. EC2 `/data` mount, deployment files, container state, TLS files, and secret-file presence/modes remain unverified. The failure cause is not established.
- CI can run without deployment: PRs and pushes to `main` run tests; manual dispatch with `confirm_deploy=false` runs CI without deploy. Pushes to `main` do not deploy; deploy requires main-branch workflow dispatch with `confirm_deploy=true`. Test/container-validation jobs have no AWS OIDC permission; deploy job alone receives `id-token: write`.
- Added a `container-validation` job with no AWS credentials: isolated production Compose build/smoke, secure-cookie and booking flows, AWS Nginx syntax check, and no-push ARM64 builds. It is a workflow definition only and has not run on GitHub yet; deploy now needs both test and container-validation success.
- The workflow directory is untracked locally and absent from `origin/main`; GitHub CLI authentication is invalid. CI/OIDC cannot be run against this local revision until it is pushed with approval and GitHub access is restored.
- Local Docker still fails with permission denied at the Docker Desktop socket. GitHub-hosted runners can run PostgreSQL service CI and QEMU/Buildx ARM64 image builds; those hosted jobs have not yet run.

## Deployment readiness follow-up: 2026-12-13

- Read-only AWS checks were repeated using profile `event-booking`. The EC2 instance is healthy and SSM Online. A read-only SSM Run Command completed successfully (`647a29dd-2d88-45de-b163-b6b6e60af09c`, `Status=Success`, `ResponseCode=0`): `/data` is mounted, `/data/postgres` exists, Docker reports ARM64, and no containers are running. The host database directory was not changed.
- GitHub role permissions now include scoped ECR push, S3 `PutObject` to `releases/*`, SSM SendCommand to the production instance/document and command status read. EC2 role includes scoped ECR pull, S3 release reads/backup reads-writes, Secrets Manager reads for the two app secret ARNs, and SSM managed-instance permissions. Policy inspection was read-only.
- Workflow gate: pushes to `main` run CI and container validation only. `workflow_dispatch` with `confirm_deploy=false` runs CI, container/ARM64 validation, OIDC identity check and read-only SSM preflight; production deploy is separately gated by `confirm_deploy=true` and depends on all checks. The workflow is still local/untracked and has not run on GitHub.
- Secrets Manager values were not read or emitted. The required `aws-secrets-manager` skill and `asm-exec` runtime resolver are unavailable in this environment, so plaintext-SecretString runtime-file resolution and EC2 file permissions remain unverified. Do not use direct `get-secret-value` as a workaround.
- Local Docker remains unavailable (`docker info` denied access to Docker Desktop socket). Backend lint/build passed; the backend test retry was blocked because PostgreSQL at `localhost:5433` was unavailable (Prisma P1001) and Supertest local bind was denied (EPERM). Frontend lint, test (1/1) and build passed. No production build or deployment ran.
- GitHub Actions/OIDC cannot yet be exercised: `.github/workflows/ci.yml` is untracked and absent from `origin/main`; local `gh` authentication is invalid. AWS CLI SSM connectivity itself is verified, but GitHub OIDC assumption remains unverified.
- Initial smoke through the public IPv4 must remain HTTPS with secure cookies. A certificate whose SAN includes the IP is needed for that smoke; do not disable secure cookies or redirect to HTTP. Production DB/password file, Compose settings, and TLS material were not inspected because that would expose secret-bearing local files.
