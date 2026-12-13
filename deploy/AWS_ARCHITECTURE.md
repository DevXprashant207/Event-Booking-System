# Deployed AWS architecture

This document describes the existing production deployment in AWS Mumbai (`ap-south-1`). It is a single EC2 host running Docker Compose, not the older proposed CloudFront/RDS topology.

## Runtime architecture

```mermaid
flowchart LR
  Browser[Browser] -->|HTTPS / HTTP| SG[EC2 security group<br/>public web ingress]
  SG --> Nginx[Nginx frontend container<br/>public ports 80 and 443]
  Nginx -->|SPA assets and route fallback| Web[React static build]
  Nginx -->|same-origin /api/*| Backend[Node.js / Express API<br/>private Docker network]
  Backend -->|private PostgreSQL connection| DB[PostgreSQL container<br/>private Docker network]
  DB -->|bind mount| EBS[Encrypted EBS<br/>mounted at /data]
  EC2[Ubuntu 24.04 ARM64<br/>t4g.small] --- Nginx
  EC2 --- Backend
  EC2 --- DB
  EC2 -->|instance role: pull images, resolve runtime secrets, upload backups| AWS[AWS services]
  AWS --> ECR[Amazon ECR<br/>backend, frontend, migration]
  AWS --> Secrets[AWS Secrets Manager]
  AWS --> S3[S3 release bundles and database backups]
  AWS --> SSM[Systems Manager Run Command]
```

Nginx is the only application container publishing host ports. Backend port 3000 and PostgreSQL port 5432 are reachable only on private Compose networking. PostgreSQL data is stored under the verified `/data/postgres` EBS path; deployments must not reset or replace it. Container restart policies and bounded JSON logs are defined in the Compose files.

## CI/CD architecture

```mermaid
flowchart LR
  PR[Pull request or push to main] --> CI[GitHub Actions CI]
  CI --> Tests[PostgreSQL service, backend tests/build, frontend tests/build]
  Tests --> Compose[Isolated Compose smoke and Nginx validation]
  Compose --> ARM[No-push linux/arm64 image builds]
  Dispatch[Manual workflow_dispatch] --> OIDC[GitHub OIDC temporary credentials]
  ARM --> Preflight[AWS OIDC and read-only SSM preflight]
  OIDC --> Preflight
  Preflight -->|confirm_deploy=true only| Publish[Build and push unique immutable images]
  Publish --> ECR[Amazon ECR]
  Publish --> Bundle[Upload deployment bundle to S3]
  Bundle --> SSM[SSM Run Command]
  ECR --> SSM
  SSM --> Backup[Back up database to S3]
  Backup --> Migrate[Prisma migrate deploy]
  Migrate --> Rollout[Update backend and Nginx frontend]
  Rollout --> Health[Health checks and deployed-release record]
```

Pull requests and pushes to `main` run CI, isolated Compose validation, and ARM64 build validation without AWS deployment credentials. A push to `main` cannot deploy. Manual `workflow_dispatch` on `main` runs a read-only AWS preflight; production deployment is gated by `confirm_deploy=true` and successful prior jobs. The workflow pins third-party actions to commit SHAs, assumes the GitHub IAM role through OIDC, publishes unique release tags, and deploys images pinned by digest through SSM.

## Deployment and recovery behavior

`deploy/deploy-ec2.sh` verifies host configuration and `/data`, authenticates to ECR with the EC2 instance role, pulls the immutable images, writes a database backup to S3 before migrations, runs the migration image, and updates only backend/frontend containers. It checks Nginx and backend readiness and records the release. Application rollback restores prior image digests; it does not reverse database migrations. Migration failure recovery uses the pre-migration backup and a reviewed recovery procedure, never an automatic database reset.

Production secrets are resolved at runtime into protected host files outside the repository. Secret values do not belong in image layers, workflow parameters, logs, or this documentation. Google OAuth is optional and not required for email/password login. Payment APIs remain deferred.

## Operational constraints

- The single EC2 host and local PostgreSQL container are single points of failure.
- The t4g.small has limited memory; the Compose files enforce service memory bounds.
- HTTP and HTTPS ingress terminate at Nginx. Backend and database ports are not published.
- Persistent data is on EBS under `/data`; preserve it during deployment, rollback, and host maintenance.
- Database backups and release bundles share the configured S3 bucket and use separate key prefixes.

See [deployment commands and recovery](README.md) and [CI workflow](../.github/workflows/ci.yml).
