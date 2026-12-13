# Phase 2 AWS deployment proposal (no resources provisioned)

The read-only STS check identified the existing `prashant-dev` IAM user in account `392815852487`. Target `ap-south-1` for regional resources. CloudFront is global. Confirm the account's remaining promotional credit, expiry, and eligible services in Billing before approving infrastructure; this review did not establish a credit balance. Set a monthly budget and alerts before creating billable resources. Credits cover only eligible charges and expire.

## Initial topology

```text
Browser --HTTPS--> CloudFront
                     |-- static routes --> private S3 bucket (OAC)
                     `-- /api/*, /health --> VPC origin --> private ARM64 EC2 :80
                                                         |-- Nginx web --> backend :3000
                                                         `-- backend --> private RDS PostgreSQL :5432
```

- CloudFront serves immutable React assets from a private S3 bucket with Block Public Access and origin access control. Use a viewer request rewrite for SPA routes in the static behavior. The `/api/*` behavior forwards all required methods, cookies, query strings, `Origin`, and authorization headers, and uses a cache policy with minimum TTL zero and caching disabled. This preserves the app's same-origin secure cookie flow. `/health` is routed to the app origin for deployment checks. Use HTTPS for viewers and for the VPC origin where supported by the chosen origin configuration.
- Start with one `t4g.small` ARM64 EC2 instance in a private subnet as a CloudFront VPC origin, avoiding an ALB's fixed cost at low traffic. Its security group accepts port 80 only from the CloudFront VPC origin service-managed security group or managed prefix list. No SSH ingress; use SSM Session Manager. Keep Docker backend and database ports unpublished. Encrypt its EBS volume and grant a narrow instance role for image delivery, logging, and secret resolution.
- Start with a small Single-AZ RDS PostgreSQL instance in private subnets with encrypted storage, automated backups, and a security group allowing 5432 only from EC2. Size after measuring actual use; Single-AZ is a cost choice with an availability tradeoff. Add Multi-AZ and a load-balanced app tier when traffic or uptime requirements justify them.
- Store JWT, database, and OAuth credentials in AWS Secrets Manager with scoped access and rotation where supported. The deployment should resolve secrets at runtime into a root-readable mode `0600` environment file outside the repo using the project's `asm-exec` dynamic-reference rule. Do not put values in CloudFormation, Docker image layers, logs, or Git. Use an instance role rather than long-lived AWS keys on EC2.
- Deliver three ARM64 images with one immutable tag. Run `prisma migrate deploy` once before starting the new app; keep migrations backward compatible because container rollback does not roll back schema. Publish the matching frontend `dist/` to S3 and invalidate relevant CloudFront paths. Use SSM for deployment, CloudWatch for logs and alerts, and explicit snapshot/restore drills for RDS.

## Cost and scaling gates

Estimate EC2, RDS compute and storage, EBS, S3, CloudFront transfer and requests, VPC endpoints or NAT, Secrets Manager, logs, and backup storage in the AWS Pricing Calculator for Mumbai before provisioning. Private EC2 needs an outbound plan for SSM, image delivery, updates, and logs; choose scoped VPC endpoints where possible and account for their hourly and data charges. Avoid assuming that credits cover every charge. A single EC2 and Single-AZ database are the low fixed-cost starting point; both are single points of failure. Add an ALB or multiple EC2 instances and RDS Multi-AZ when measured demand or uptime objectives require them.

Sources: [CloudFront VPC origins](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-vpc-origins.html), [CloudFront private S3 origins](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html), [RDS PostgreSQL pricing](https://aws.amazon.com/rds/postgresql/pricing/), [AWS promotional credit terms](https://aws.amazon.com/awscredits/).
