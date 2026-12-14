# Test Report

Entries below are dated snapshots; later sections supersede earlier readiness statements. The newest local compliance verification is dated 2026-12-14.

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
- Backend test suite using the isolated `event_booking_test` database on port 5433: **12 suites / 81 tests passed**. The test URL is intentionally omitted from this report.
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

## Compliance fixes and current local verification: 2026-12-14

- Admin seed now requires explicit `ADMIN_EMAIL` and `ADMIN_PASSWORD`; the runtime schema no longer carries seed-only defaults, and current docs, source and Postman collection contain no default admin password. Six focused environment/seed configuration tests passed. Changes were developed test-first: assertions failed before the environment-validation and seed helpers were hardened, then passed afterward.
- Backend lint and TypeScript production build passed. The full backend suite ran against the verified isolated test container on port 5433: **13 suites / 84 tests passed**. Coverage: **88.36% statements, 67.14% branches, 87.50% functions, 89.44% lines**. The HTML report is in ignored local `Backend/coverage/`.
- Frontend lint, production build, and Vitest passed (1 test). The matching Vitest V8 coverage provider was added; npm audit reported 0 vulnerabilities. Coverage: **48.88% statements, 41.92% branches, 50.74% functions, 51.39% lines**. The HTML report is in ignored local `frontend/coverage/`; only one existing smoke test exercises the app, so substantial test gaps remain.
- Docker was unavailable inside the sandbox, but `docker info` succeeded with approved access. The existing test database container was already healthy; its configured target was verified as `event_booking_test` on port 5433 before the test suite cleared test rows. The development database on port 5432 and all Docker volumes were left untouched.
- The first focused seed-helper coverage invocation alone reported 0% application source because the helper is in `prisma/seed.ts`, outside Jest's configured `src/**/*.ts` collection; the complete 13-suite run above is the valid backend coverage baseline.
- The previously recorded GitHub CI/deployment run remains historical evidence; no new GitHub Actions run or production deployment was triggered for these changes.
- Kilo completeness was verified against both the native CLI inventory and a read-only query of the local Kilo SQLite session/project tables: exactly one matching session was present, matching the sanitized 367-message export. The export was not transformed. Its credential-pattern scan found no matches.
- A stale temporary admin password default was found in the runtime schema and removed. That value had already been exposed in earlier project material and should be treated as compromised: rotate any account or secret that reused it. Historical Git objects are unchanged; removing current copies does not erase that exposure.
- The ignored, untracked local `Backend/.env` contains a Google OAuth client-secret setting. It was excluded from Git and from the working-tree scan; rotate that client secret if it was shared or exposed outside this local file. The current working-tree scan found zero AWS key IDs, GitHub tokens, Google client-secret patterns, private-key markers, or old admin-password matches in scanned files. This signature scan does not prove historical Git objects are clean.
- Important gaps remain: frontend behavior coverage is minimal; current full backend integration coverage could not be measured; ChatGPT's original transcript is still pending from the owner. No historical TDD evidence was created or altered.

## Assessment follow-up: frontend coverage and archive verification: 2026-12-14

- Genuine local Red-Green-Refactor sequence: `fc08098` specified the landing-page venue search URL and failed against the old `name` parameter; `6fd4ab4` fixed venue filtering; `acba64c` extracted URL filter parsing and retained legacy query parameters. Each commit has a Codex co-author trailer. No historical commits were changed.
- Frontend: **11 test files / 78 tests passed** with `npm test -- --coverage`. V8 coverage for the explicitly configured auth, API, event, page, and utility scope: **89.73% lines, 88.67% statements, 81.75% functions, 77.15% branches**. Google OAuth callback and unfinished placeholder page are excluded from this scope. Login, registration, session bootstrap/logout, route authorization, search, booking, cancellation, admin event operations, API error mapping, and client calls have behavior tests.
- Frontend `npm run lint`: passed without warnings. `npm run build`: passed. Vite still reports the existing large 3D chunk (about 1.1 MB before gzip); no bundle refactor was attempted.
- Backend `npm run test:coverage`: **13 suites / 84 tests passed** against the isolated `event_booking_test` PostgreSQL database on port 5433. Coverage: **89.44% lines, 88.36% statements, 87.50% functions, 67.14% branches**. The command verified the local test target before running. `npm run lint` and `npm run build` passed.
- Codex source inventory had 18 local sessions; all eight with the repository working directory/path marker are archived. A record-by-record source comparison confirmed all **273 visible user/assistant messages** (including assistant commentary) and eight metadata records are present in native JSONL structure. Three previously exposed temporary admin password occurrences are redacted. Non-user-facing internal/tool records are excluded. No high-confidence credential signatures were found in the archived Codex transcripts.
- The Kilo sanitized export remains the original user-provided JSON file. Its prior checks found one repository session, valid JSON and 367 messages; the local Kilo inventory/database corroboration is documented above. ChatGPT history is still pending from the owner.
- Credential rotation: the previously exposed temporary admin password has been replaced in the ignored local `Backend/.env` with a newly generated value; the file remains untracked and has mode `0600`. Local Git history search still finds the old value in five prior commits, so changing current files does not remove the historical exposure. The same ignored file has a Google OAuth client-secret setting; no matching OAuth secret signature was found in the archived sessions or current repository files, so rotate it if the provider secret was shared elsewhere. The production secret could not be compared because `asm-exec` had no AWS credentials in this session; treat production as requiring rotation if that old value was used. No credential values are reproduced here.
- Frontend test additions and archive/document updates remain uncommitted. The three RGR commits are local on `codex/frontend-coverage-tdd`; nothing was pushed or deployed.
