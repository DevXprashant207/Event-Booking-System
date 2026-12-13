# Eventix — Screenshots & Architecture

This folder contains screenshots of the Event Ticket Booking System and diagrams of its AWS infrastructure and CI/CD pipeline.

## Application Screenshots

### Home Page

![Eventix home page](./home.png)

### Login Page

![Login page](./login.png)

### Registration Page

![Registration page](./register.png)

### Events Page

![Events page](./events.png)

### Admin Dashboard

![Admin dashboard](./admin_dashboard.png)

## AWS Infrastructure Architecture

The application is deployed on AWS EC2 in the Mumbai region using Docker Compose. Nginx serves the React frontend and proxies API requests to the Node.js backend. The backend and PostgreSQL are not directly exposed to the internet.

The deployment uses Amazon ECR for container images, encrypted EBS for persistent database storage, Amazon S3 for database backups, AWS Secrets Manager for runtime secrets, and AWS Systems Manager for remote deployment.

![AWS infrastructure architecture](./aws-infra.png)

## CI/CD Pipeline Architecture

GitHub Actions runs automated tests, linting, type checking, builds, and container smoke tests. Production deployment requires explicit confirmation and uses AWS OIDC authentication, ARM64 Docker images, Amazon ECR, and AWS Systems Manager.

The deployment process includes pre-migration database backups, Prisma migrations, and application health checks.

![CI/CD pipeline architecture](./ci-cd-pipeline.png)

## Project Links

- [Main project README](../README.md)
- [AI prompts and usage](../prompts/README.md)
- [Live demo](https://13.206.252.231/)

**Note:** The live demo uses a self-signed TLS certificate as of the last verified deployment, so browsers may display a security warning.
