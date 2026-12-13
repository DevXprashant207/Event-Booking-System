# Backend

TypeScript/Express API for account authentication, events, bookings, cancellations, and admin event management. Data is stored in PostgreSQL through Prisma.

## Requirements

- Node.js 22 and npm
- Docker Compose for local PostgreSQL

## Local setup

From the repository root:

```bash
cd Backend
npm ci
cp .env.example .env
docker compose up -d postgres postgres_test
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The API listens on `http://localhost:3000`. `Backend/.env.example` contains local-only database settings and placeholders. Set a unique `JWT_SECRET` in the ignored `.env` file. Do not put production secrets in this file or commit it.

To create a local administrator, set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` in the ignored `.env`, then run:

```bash
npm run prisma:seed
```

The seed requires both values, has no shared default account or password, hashes the configured password, and does not promote an existing non-admin account. Production deployments run migrations only and do not seed automatically.

Google OAuth is implemented but optional. Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, and `FRONTEND_URL` only when you have a configured OAuth client. Payment APIs and provider integration are deferred.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with file watching |
| `npm run build` | Compile the production backend |
| `npm start` | Run the compiled API |
| `npm run lint` | Run ESLint |
| `npm test -- --watchman=false` | Run Jest and Supertest suites |
| `npm run test:coverage -- --watchman=false` | Run backend tests and write coverage under `coverage/` |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Apply development migrations with Prisma Migrate |
| `npm run prisma:migrate:deploy` | Apply committed migrations in CI/production |
| `npm run prisma:seed` | Create the explicitly configured local admin |

Tests use the separate `event_booking_test` database on host port 5433. The database test container is defined by `Backend/docker-compose.yml`. Never point `DATABASE_URL_TEST` at the development or production database; integration test setup clears its tables.

## API endpoints

- `GET /health`: process liveness
- `GET /ready`: database readiness
- `GET /api-docs`: Swagger UI
- `GET /api-docs.json`: OpenAPI document
- Auth, event, booking, cancellation, and admin endpoints are listed in [API documentation](API_DOCUMENTATION.md).

## Architecture and tests

Feature code is grouped under `src/modules/{auth,events,bookings}` into routes, controllers, validation, and services. Shared configuration, middleware, errors, and utilities live under `src/`. Integration tests are in `tests/integration/`; the suite exercises database-backed HTTP behavior, authentication, authorization, bookings, cancellations, and security cases.

See [ARCHITECTURE.md](ARCHITECTURE.md), [TESTING.md](TESTING.md), [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md), and [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for detail.
