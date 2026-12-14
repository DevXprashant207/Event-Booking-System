# Event Ticket Booking System

A full-stack ticket booking application with role-based admin event management.

## Features

- Email and password registration/login with secure HTTP-only session cookies
- Optional Google OAuth sign-in when OAuth credentials are configured
- Event browsing, search, event details, and ticket booking
- Booking history and cancellation
- Admin event create, update, delete, and seat management
- PostgreSQL persistence with Prisma migrations
- Express API documentation through Swagger/OpenAPI

Payment APIs and payment-provider integration are deferred. The application does not process real payments.

## Technology

- Backend: Node.js 22, TypeScript, Express, Prisma, PostgreSQL, Jest, Supertest
- Frontend: React, TypeScript, Vite, React Router, TanStack Query, Vitest
- Production: Docker Compose, Nginx, AWS EC2 ARM64, ECR, S3, SSM, GitHub Actions OIDC

## Local setup

### Prerequisites

- Node.js 22 and npm
- Docker with Docker Compose

Clone the repository and install dependencies:

```bash
git clone https://github.com/DevXprashant207/Event-Booking-System.git
cd Event-Booking-System
cd Backend && npm ci
cd ../frontend && npm ci
```

Configure the backend and start its local development and test databases:

```bash
cd ../Backend
cp .env.example .env
# Review Backend/.env and set a unique local JWT_SECRET.
docker compose up -d postgres postgres_test
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The API is available at `http://localhost:3000`; health and API documentation are at `/health`, `/api-docs`, and `/api-docs.json`. Vite proxies `/api` and `/health` to this backend, so no frontend API URL is required for local development.

In a second terminal, start the frontend:

```bash
cd Event-Booking-System/frontend
npm run dev
```

Open `http://localhost:5173`.

Admin seeding is optional. Set a unique `ADMIN_EMAIL` and strong `ADMIN_PASSWORD` in the ignored `Backend/.env` file before running `npm run prisma:seed` from `Backend/`. The seed has no default credentials, refuses to run without both values, hashes the password, and will not promote an existing user. Never reuse a production password for local development.

Google OAuth is optional locally. Leave its variables empty unless you have configured a Google OAuth client and callback URL. The browser login flow continues to work with email and password.

See [Backend README](Backend/README.md) and [Frontend README](frontend/README.md) for component-specific commands.

## Tests and coverage

Backend, from `Backend/`:

```bash
npm run lint
npm run build
npm test -- --watchman=false
npm run test:coverage -- --watchman=false
```

Frontend, from `frontend/`:

```bash
npm run lint
npm test
npm run build
```

See [TEST_REPORT.md](TEST_REPORT.md) for dated results and known coverage gaps. Frontend tests currently use Vitest; the CI workflow runs them on pull requests and pushes to `main`.

## Screenshots and diagrams

Screenshots of the application and diagrams of the deployed AWS architecture and CI/CD pipeline are in [screenshots/README.md](screenshots/README.md). The diagrams describe the live EC2 and Docker Compose architecture, not a proposed future design.

## Production architecture and CI/CD

The public entry point is Nginx on the existing ARM64 EC2 instance in `ap-south-1`. Nginx serves the React SPA and proxies same-origin API requests to the backend. Backend and PostgreSQL communicate on a private Docker network; only Nginx publishes web ports. PostgreSQL persists on EBS mounted under `/data`. ECR stores images, S3 stores deployment bundles and database backups, Secrets Manager supplies runtime secrets, and SSM runs deployments on EC2.

GitHub Actions runs backend and frontend checks plus isolated Compose and ARM64 image validation on pull requests and pushes to `main`. A push to `main` does not deploy. Manual `workflow_dispatch` runs CI and a read-only AWS preflight; production deployment runs only when the dispatch input `confirm_deploy` is explicitly `true`. The deploy job uses GitHub OIDC temporary credentials, publishes immutable images, uploads the bundle to S3, deploys with SSM, and verifies health. See [deploy/AWS_ARCHITECTURE.md](deploy/AWS_ARCHITECTURE.md) and [deploy/README.md](deploy/README.md).

## My AI Usage

I used OpenCode, Kilo, Codex, and ChatGPT during development and deployment. I did not use Claude.

- **OpenCode:** implementation and testing across backend and frontend features, including cancellation, API documentation, and session/authentication changes. An original session export is archived under `prompts/original/` with credential values redacted; reconstructed prompt notes are kept separately.
- **Kilo:** frontend integration and authentication, booking, and admin flows. The native `--sanitize` export is at `prompts/kilo/ses_d9b4b12c4ffelh3dYAvXfOZck7.json`. The repository CLI inventory and a read-only local database query both found exactly one assessment-related session; see `prompts/kilo/SESSION_INVENTORY.md`. Reconstructed notes remain separate.
- **Codex:** deployment planning, CI/CD, Docker, Nginx, production verification, and repository compliance work. Available project sessions are archived under `prompts/original/codex/` as visible dialogue exports with sensitive values redacted; internal reasoning and machine tool traces are excluded.
- **ChatGPT:** project and deployment planning, live verification coordination, and assessment review. The owner will provide the original ChatGPT history separately; none is invented or substituted here.

The four commits `3ef85d9`, `c72c36a`, `559bdc8`, and `eb1e8ec` contain an incorrect Claude co-author trailer. The source session evidence supports OpenCode-assisted work. The original commit objects are unchanged; see [AI attribution correction](prompts/AI_ATTRIBUTION_CORRECTION.md).

## Project documents

- [Backend API and architecture](Backend/README.md)
- [Frontend development](frontend/README.md)
- [Production architecture](deploy/AWS_ARCHITECTURE.md)
- [Deployment and troubleshooting](deploy/README.md)
- [Test report](TEST_REPORT.md)
- [Original and reconstructed AI history](prompts/README.md)
