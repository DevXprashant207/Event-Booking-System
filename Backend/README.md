# Event Ticket Booking System (Backend)

Production-quality backend for an event ticket booking platform.

## Status

- **Phase 0-7:** Approved/complete (per implementation tracker)
- **Phase 8:** In progress (Swagger/OpenAPI + Postman collection)
- **Implementation:** Auth, events, bookings, cancellation, integration/security tests, and API docs tooling implemented.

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

## API Docs (Phase 8)

- Swagger UI: `http://localhost:3000/api-docs`
- OpenAPI JSON: `http://localhost:3000/api-docs.json`
- Postman collection: `postman/Event-Booking-System.postman_collection.json` (includes `baseUrl`, `userToken`, `adminToken`, `eventId`, `bookingId` variables)

## Documentation

- `ARCHITECTURE.md`
- `DATABASE_SCHEMA.md`
- `API_ENDPOINT_SPECIFICATION.md`
- `API_DOCUMENTATION.md`
- `TESTING.md`
- `PHASE_PLAN.md`
- `CHANGELOG.md`
- `IMPLEMENTATION_PROGRESS.md`
