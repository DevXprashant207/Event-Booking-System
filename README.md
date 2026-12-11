# Event Ticket Booking System (Backend)

Production-quality backend for an event ticket booking platform.

## Status

- **Phase 0:** Approved (analysis/architecture)
- **Phase 1:** Complete (awaiting approval) - project setup
- **Implementation:** Skeleton only (health endpoint + config + tooling). No business features yet.

## Tech Stack

- Node.js + TypeScript (strict)
- Express.js
- PostgreSQL + Prisma
- JWT authentication + bcrypt (planned)
- Google OAuth 2.0 (planned)
- Zod validation
- Jest + Supertest
- Swagger/OpenAPI (planned)
- Docker

## Project Structure

```text
src/
  config/        # env validation/config
  middleware/    # error handlers (auth/validation later)
  errors/        # AppError
  modules/       # auth/users/events/bookings (Phase 3+)
  app.ts         # Express app wiring
  server.ts      # server bootstrap
prisma/
  schema.prisma  # Prisma schema (Phase 2 models)
tests/
  integration/   # Supertest integration tests
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file:
   ```bash
   cp .env.example .env
   ```
3. (Optional for now) start PostgreSQL with Docker:
   ```bash
   docker compose up -d postgres postgres_test
   ```

## Scripts

- `npm run dev` - start dev server (tsx watch)
- `npm run build` - TypeScript build
- `npm start` - run built server
- `npm test` - run tests
- `npm run test:coverage` - run tests with coverage
- `npm run lint` - ESLint
- `npm run format:check` - Prettier check
- `npm run prisma:generate` - generate Prisma client

## Health Check

- `GET /health` -> `200` `{ "success": true, "data": { "status": "ok" } }`

## Documentation

- `ARCHITECTURE.md`
- `DATABASE_SCHEMA.md`
- `API_ENDPOINT_SPECIFICATION.md`
- `API_DOCUMENTATION.md`
- `TESTING.md`
- `PHASE_PLAN.md`
- `CHANGELOG.md`
- `IMPLEMENTATION_PROGRESS.md`

## Next Step

After review, approve Phase 1 by replying with:

`APPROVE PHASE 1`
