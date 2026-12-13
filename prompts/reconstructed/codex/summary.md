# Codex — Eventix Development and Deployment Prompts

These are cleaned, reconstructed prompt notes based on the available deployment discussion. They are not a verbatim Codex session export. Keep the original session history separately for assessment purposes. Credentials are omitted.

## Master Prompt — AWS Deployment

Help me deploy my existing Event Ticket Booking System on AWS. Review the repository and its current configuration first. Use Docker Compose, EC2, ECR and GitHub Actions for CI/CD. Keep the backend and PostgreSQL private behind Nginx. Use secure secret handling and GitHub OIDC instead of permanent AWS keys. Work step by step, verify each stage, preserve existing data and ask before creating additional infrastructure. Keep the deployment simple and cost-effective.

## Prompt 1 — Review the project

Check the existing backend, frontend, Docker configuration and tests. Tell me what is ready and what needs to be fixed before deployment.

## Prompt 2 — Set up CI/CD

Create a GitHub Actions pipeline for testing, building ARM64 Docker images, pushing them to ECR and deploying to the existing EC2 instance. Keep production deployment manually approved.

## Prompt 3 — Configure the production server

Use the existing EC2 instance, IAM role and persistent EBS storage. Configure Docker Compose, Nginx, production environment variables and database backups without exposing secrets.

## Prompt 4 — Fix deployment failures

Check the failed workflow logs and fix the SSM command and database backup validation issues. Make sure only one PostgreSQL container uses the persistent database directory. Do not delete any existing data.

## Prompt 5 — Verify deployment

Check whether the frontend, backend and database are healthy. Verify the public URL, API readiness and Nginx routing. Make sure the backend and database ports are not publicly exposed.

## Prompt 6 — Configure domain and HTTPS

Configure eventix.jo3.org with a trusted SSL certificate and automatic renewal. Preserve the existing IP-based deployment and check the frontend URL and authentication configuration.

## Prompt 7 — Google authentication

Configure Google OAuth using the existing client and the production callback URL. Keep credentials out of GitHub and logs. If domain or certificate issues block OAuth, leave it pending.

## Prompt 8 — Temporary public demo

The presentation deadline is close. Check whether a temporary Cloudflare Quick Tunnel can provide a working HTTPS demo without rebuilding the application.

## Prompt 9 — Keep a fixed submission URL

Do not use a random tunnel URL for the final submission. Check alternative trusted certificate options, but keep the existing IP URL available for the assessment. Skip Google OAuth if it delays submission.

## Prompt 10 — Seed the admin account

Stop domain and OAuth work for now. Create a demo admin account in the existing production database using the application's bcrypt hashing mechanism and approved secret resolver. Preserve existing records and verify admin access. Do not expose the password or trigger unnecessary builds.

## Prompt 11 — Restore IP routing

The IP login URL redirects to the domain and returns a 404. Check the live Nginx configuration, remove the unwanted redirect and restore SPA routing. Keep the existing frontend origin, database and admin account unchanged. Verify the login, register and events pages.

## Verification notes

Available agent reports confirmed successful CI/CD deployment, healthy containers, admin seeding and HTTP 200 responses for the IP-based frontend routes. Trusted SSL and production Google OAuth remained pending at the time of submission. These notes do not establish that every requested end-to-end test passed.
