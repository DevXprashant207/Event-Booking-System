# Phase 2 production Docker verification

Date: 2026-12-13. No AWS resources were provisioned, and no changes were committed or pushed.

## Scope and results

| Check | Result |
| --- | --- |
| Production Dockerfiles | Backend and frontend multi-stage builds completed. Backend runtime has production-only dependencies and runs as `node`; migration image runs as `node`. Frontend runtime contains Nginx and built static files, not Node build tooling. |
| Compose | `compose.production.yml` plus `deploy/compose.verify.yml` validates. Local database uses tmpfs in separate project `event-booking-phase2`; development volumes were untouched. |
| Migrations | Fresh isolated PostgreSQL applied `0001_init` and `0002_add_checks`; repeat migration reported no pending migrations. Admin seed ran and was idempotent. |
| Container health | Database, backend, web, and local HTTPS sidecar reached healthy status. `/nginx-health`, `/health`, and `/ready` returned 200 through HTTPS. |
| Reverse proxy | HTTPS endpoint `https://localhost:8443` served the SPA and proxied `/api/*` to the backend. Backend port 3000 and verification database port 5432 had no host bindings. |
| Backend regression | 12 suites / 81 tests passed after dependency and seed changes. TypeScript build and ESLint passed. |
| Frontend | Production image built; current Vitest run passed 1/1 test and TypeScript/Vite production build passed with a large chunk warning. |
| End-to-end HTTPS smoke | Registration, login, authenticated session, admin event create/update, search, ticket booking, booking history, cancellation, and logout passed through the public endpoint. |
| Cookies and origin protection | Registration cookie carried `Secure`, `HttpOnly`, `SameSite=Lax`, and `Path=/`; the HTTPS cookie jar sent it to `/api/auth/me`. Logout cleared the browser cookie; later `/api/auth/me` returned 401 without bearer auth. A cross-origin mutation returned 403 and a normal user could not create an event. |
| Production dependencies | `npm audit --omit=dev` reported zero findings after updating bcrypt and Zod. |

The previous development PostgreSQL services remain on host ports 5432 and 5433. Those ports belong to the separate development Compose project; the verification database has no published port.

## Security and resource review

- `APP_ENV_FILE` and generated local key/password files were mode `0600` in a mode `0700` temporary directory. Local values are disposable. Production secrets still require runtime resolution from AWS Secrets Manager into a protected file before deployment.
- Backend has a read-only root filesystem, `/tmp` tmpfs, all capabilities dropped, `no-new-privileges`, a 768 MiB memory limit, and `unless-stopped` restart. Web has `no-new-privileges`, a 128 MiB limit, and `unless-stopped` restart. Nginx's default image still starts a root master process; this should be hardened in a later container revision.
- Final images measured backend 519 MB, migration 816 MB, and web 103 MB. Idle memory was about 31 MiB backend, 9 MiB web, 81 MiB database, and 9 MiB local TLS sidecar. These are one-point measurements, not load-test sizing evidence.
- The migration image contains build tooling and should only run for deployment. The backend and web images carry no environment values in their build arguments. Do not use `docker compose config` or logs that print environment contents in production diagnostics.
- The full backend install used in the ephemeral migration image still reports 19 moderate dependency audit findings in development tooling. The production-only dependency audit reports zero; review the migration toolchain separately before AWS release.

## Remaining gaps and deployment gates

- `GET /api/payments/mock` returned 404. The repository has no payment routes, service, or schema, so a mock payment transaction could not be tested. Booking currently creates a confirmed booking without payment. Add a payment feature and its tests before advertising payment support.
- The production environment uses disposable OAuth placeholders, so real Google sign-in and callback configuration were not validated. Configure the real HTTPS callback in Google before deployment.
- Logout clears the browser cookie but does not revoke an already copied JWT before its expiry. The HTTPS smoke test confirmed a copied bearer token still returned 200 from `/api/auth/me` after logout. The API returns that token in its JSON response. Define the desired revocation policy before treating logout as immediate token invalidation.
- The self-signed local certificate validates HTTPS behavior with certificate verification disabled by the smoke script. CloudFront TLS, real origin integration, RDS connectivity, secrets resolution, backup/restore, and deployment rollback have not been exercised on AWS.
- The AWS credit balance, expiry, and service eligibility were not established. Confirm them and estimate Mumbai costs before any billable deployment. See [AWS architecture proposal](AWS_ARCHITECTURE.md).

## Commands

From the repository root:

```sh
./deploy/verify-local.sh start
./deploy/verify-local.sh smoke
./deploy/verify-local.sh status
./deploy/verify-local.sh stop
```

Production build, release, stop, and troubleshooting commands are in [the deployment runbook](README.md).

## Files changed for Phase 2

- `Backend/Dockerfile`, `compose.production.yml`: non-root migration process and hardened backend runtime settings.
- `Backend/package.json`, `Backend/package-lock.json`, `Backend/src/modules/bookings/bookings.validation.ts`: patched bcrypt and Zod with compatible validation code.
- `Backend/prisma/seed.ts`, `Backend/tests/integration/seed.test.ts`: prevent an existing self-registered account from being promoted during admin seeding.
- `Backend/src/config/env.ts`, `Backend/tests/integration/env.test.ts`: reject documented placeholder production secrets.
- `deploy/compose.verify.yml`, `deploy/nginx.verify.conf`, `deploy/verify-local.sh`, `deploy/smoke.verify.py`: isolated production container and HTTPS verification workflow.
- `deploy/README.md`, `deploy/AWS_ARCHITECTURE.md`, this report: operations and proposed AWS topology.

The other uncommitted repository changes reviewed at the start of Phase 2 were preserved.

## Phase 3 deployment preparation follow-up: 2026-12-13

- Migration image now installs only pinned Prisma/client, bcrypt, and tsx dependencies from `Backend/migration/package-lock.json`; migration image build reports 0 vulnerabilities across 14 packages.
- The rebuilt image ran `prisma migrate deploy` against the isolated Phase 2 verification database (2 migrations found, no pending migrations) and ran the seed successfully. Existing app/dev DBs were not targeted.
- `compose.production.yml` + `compose.aws.yml` validates with services db/backend/web. Backend and DB publish no host ports; web publishes configured 80/443. Targeted env/seed tests pass (2 suites, 6 tests).
- Phase 3 setup and exact first console session are in `deploy/PHASE3_AWS_PLAN.md`. AWS resources, credits, secrets, DNS, TLS and CI OIDC are not yet verified/provisioned. Payment and Google OAuth remain deferred.
