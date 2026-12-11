# Architecture

## 1. Purpose

This document defines the architecture for the Event Ticket Booking System backend. It is the source of truth for Phase 0 decisions and will be updated as the system evolves.

## 2. Goals

- Build a production-quality, maintainable REST API backend.
- Enforce business rules reliably (no overselling, no invalid bookings, strong auth).
- Support safe concurrency for booking operations.
- Keep the codebase testable with TDD and clear module boundaries.
- Make the system deployable and observable (Docker, logging, health checks).

## 3. Technology Decisions (Mandatory)

- **Runtime:** Node.js
- **Language:** TypeScript (strict mode)
- **Framework:** Express.js
- **Database:** PostgreSQL (persistent, source of truth)
- **ORM:** Prisma (migrations + typed DB access)
- **Auth:** JWT (access tokens) + bcrypt password hashing
- **OAuth:** Google OAuth 2.0
- **Validation:** Zod (request/body/query/params validation)
- **Testing:** Jest + Supertest
- **API Docs:** Swagger / OpenAPI
- **Containerization:** Docker (Postgres + app)
- **Version Control:** Git

No replacements without explicit approval.

## 4. High-Level Architecture

The system uses a modular, layered architecture.

**Request flow:**
`Routes -> Middleware -> Controllers -> Services -> Prisma -> PostgreSQL`

### Responsibilities

- **Routes**: Define HTTP endpoints and attach middleware/controllers. No business logic.
- **Middleware**: Cross-cutting concerns (auth, role checks, validation, error handling, request logging).
- **Controllers**: HTTP boundary. Parse validated input, call services, map results to HTTP responses.
- **Services**: Business logic and transactional workflows. Enforce domain rules.
- **Prisma/DB layer**: Data access via Prisma Client. Transactions for multi-step mutations.
- **PostgreSQL**: Enforces persistence and integrity constraints (unique, FK, checks where appropriate).

## 5. Proposed Project Structure

```
src/
  config/                 # env loading/validation, app config
  modules/
    auth/
      auth.routes.ts
      auth.controller.ts
      auth.service.ts
      auth.validation.ts
      auth.types.ts
      auth.test.ts        # unit-level tests colocated (where appropriate)
    users/
      user.service.ts
      user.types.ts
    events/
      events.routes.ts
      events.controller.ts
      events.service.ts
      events.validation.ts
      events.test.ts
    bookings/
      bookings.routes.ts
      bookings.controller.ts
      bookings.service.ts
      bookings.validation.ts
      bookings.test.ts
  middleware/
    auth.middleware.ts
    authorize.middleware.ts
    validate.middleware.ts
    error.middleware.ts
  utils/
    asyncHandler.ts
    jwt.ts
    password.ts
    pagination.ts
  errors/
    AppError.ts
    httpErrors.ts
  types/
    express.d.ts
  app.ts                  # Express app wiring
  server.ts               # HTTP server bootstrap

prisma/
  schema.prisma
  migrations/
  seed.ts

tests/
  integration/
  fixtures/
  setup/

docker/
  (optional docker-related files)

docs/ (optional) or root-level docs
```

Notes:

- Controllers remain thin; services own rules like seat checks, ownership, cancellation windows.
- Integration tests (Supertest) live under `tests/integration` to exercise full HTTP + DB flow.
- Module-level tests may be used for focused logic, but business-critical behavior will be verified via integration tests against a real PostgreSQL test database.

## 6. Core Domain Model (Summary)

### Entities

- **User**
  - Owns bookings
  - Has role: `USER` or `ADMIN`
  - Can authenticate via password or Google OAuth (linked account)
- **Event**
  - Has unique `eventCode`
  - Has capacity (`totalSeats`) and mutable `availableSeats`
  - Can be booked only if in the future
- **Booking**
  - Belongs to one user and one event
  - Stores `tickets`, `totalPrice`, `status` (`CONFIRMED`/`CANCELLED`), timestamps
  - Price is captured at booking time (snapshot)

### Relationships

- User 1..\* Booking
- Event 1..\* Booking

See `DATABASE_SCHEMA.md` for full schema and ER diagram.

## 7. Key Architectural Decisions

### 7.1 Authentication & Authorization

- **JWT access tokens** signed with a server secret (`JWT_SECRET`), containing `sub` (userId) and `role`.
- Token expiry configured via env (`JWT_EXPIRES_IN`, e.g. `1h`).
- **Password auth**: bcrypt hash (configurable salt rounds, default 10-12).
- **Google OAuth 2.0**:
  - Use server-side OAuth flow (Authorization Code) with configured callback URL.
  - Verify Google identity (ID token / userinfo) via official Google libraries.
  - Store `googleId` (and provider) on the user record for linking.
  - Account linking rule (safe default): if a Google account returns an email that matches an existing local user, link the Google ID to that user only after verifying the email is confirmed by Google; otherwise create a new user.
  - Never trust client-provided role. Public OAuth registration creates/returns a `USER`.
- **RBAC**: `requireAuth` middleware validates JWT; `requireRole('ADMIN')` guards admin endpoints.

### 7.2 Validation & Error Handling

- Zod schemas per endpoint for `body`, `params`, and `query`.
- Centralized error middleware returns consistent JSON error shape:
  ```json
  { "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
  ```
- Map known domain errors to proper HTTP statuses (400/401/403/404/409/422 as appropriate).
- Unknown errors return 500 without leaking internals; logged server-side.

### 7.3 Booking Consistency & Concurrency (Critical)

Overselling is prevented by enforcing seat checks and updates atomically in the database.

**Chosen approach (to be implemented in Phase 5):**

- Use a Prisma transaction (`prisma.$transaction`) for booking creation:
  1. Read event (and ensure it exists, is upcoming).
  2. Atomically decrement seats using a conditional update (e.g. `updateMany` where `id = ? AND availableSeats >= tickets`).
  3. If update count is 0, reject with "insufficient seats".
  4. Create booking record with `totalPrice = tickets * event.ticketPrice` (price at booking time) and status `CONFIRMED`.
- This ensures concurrent requests cannot both succeed when seats are insufficient.
- For PostgreSQL, this relies on row-level locking/atomic update semantics; we will also add an integration/concurrency test to prove behavior.

**Cancellation transaction:**

- In a transaction: lock/read booking, verify ownership + status + event start time, mark CANCELLED, increment event `availableSeats` by booking.tickets.
- Use conditional update / status check to prevent double-cancellation race.

### 7.4 Money & Time Handling

- `ticketPrice` and `totalPrice` stored as `Decimal` (Prisma `Decimal` / Postgres `NUMERIC`) to avoid floating point errors.
- All timestamps stored as UTC (`timestamptz`).
- "Past event cannot be booked" and "cancel only before event starts" are evaluated against current server time (UTC) compared to `eventDateTime`.

### 7.5 Event Code & Uniqueness

- `eventCode` has a DB unique constraint.
- Service layer also handles unique-violation errors gracefully (Prisma P2002) to return a clear 409 response.
- Updates to `eventCode` are validated the same way.

### 7.6 Soft vs Hard Delete (Events)

- Default: hard delete only when safe. Because bookings reference events, we will prefer **soft delete** (`isDeleted`/`deletedAt`) or restrict deletion when bookings exist.
- Decision to finalize during Phase 4 based on integrity and API expectations; either way, deletion will not corrupt booking history. (Recommended: soft delete / archive flag; list/search exclude deleted events.)

### 7.7 API Design Conventions

- Base path: `/api`
- JSON request/response bodies.
- Plural resource names (`/events`, `/bookings`).
- Auth via `Authorization: Bearer <token>`.
- Pagination for list endpoints (Phase 4+): `page`, `limit` with sensible defaults.
- Consistent response envelope:
  - Success: `{ "success": true, "data": ... }`
  - Error: `{ "success": false, "error": { ... } }`

### 7.8 Configuration & Secrets

- Environment variables validated at startup (Zod schema).
- `.env.example` committed; `.env` never committed.
- Secrets: `DATABASE_URL`, `JWT_SECRET`, Google OAuth client ID/secret/callback URL.

### 7.9 Observability & Operations

- Structured logging (request id, method, path, status, duration; no secrets).
- Health endpoint: `GET /health`.
- Graceful shutdown: close HTTP server and Prisma connection on SIGTERM/SIGINT.
- Docker Compose for local Postgres (and optionally the app).

## 8. Security Considerations

- Hash passwords with bcrypt; never store or log plaintext passwords.
- JWT secret of sufficient length; short expiry; validate signature and expiry.
- Rate limiting on auth endpoints (to be added; at minimum documented for Phase 7/8).
- Input validation everywhere (Zod) to prevent malformed data.
- ORM parameterized queries via Prisma (mitigates SQL injection).
- CORS configured explicitly.
- Security headers via Helmet.
- Avoid leaking sensitive info in errors (no stack traces in production responses).
- OAuth: validate state/nonce (CSRF protection), restrict redirect URI to configured callback, only trust verified Google emails.
- Admin seeding: initial admin created by secure seed script using env-provided credentials, not public registration.

## 9. Testing Strategy

- **TDD (Red-Green-Refactor)** for every feature.
- **Unit/Module tests**: validation schemas, utility functions, service edge cases (mocked where appropriate).
- **Integration tests**: Supertest against an Express app connected to a real PostgreSQL test database.
- **Test database**: separate `DATABASE_URL` for tests; migrations applied before tests; DB cleaned between tests.
- **Coverage**: collect and report coverage via Jest; focus on meaningful coverage of business rules.
- **Concurrency tests**: simulate parallel booking requests to verify no overselling.
- **Regression tests**: added for every bug fix.

Details in `TESTING.md` (created/expanded in Phase 1).

## 10. Phase 0 Risks / Open Decisions (for approval)

These are small choices that affect implementation; defaults are proposed:

1. **Event delete behavior**: recommend soft-delete/archive to preserve booking history (vs. hard delete blocked when bookings exist). _Proposed: soft delete._
2. **Auth token type**: access token only (simpler) vs. access+refresh tokens. _Proposed: access token only with sensible expiry; can extend later._
3. **Google OAuth flow**: API-driven JSON flow (frontend sends Google ID token to backend) vs. server redirect/callback flow. _Proposed: support server redirect callback for end-to-end backend flow, and document clearly; can also accept ID token if needed._
4. **Pagination defaults**: _Proposed: `page=1`, `limit=20`, max 100._
5. **Ticket price currency/format**: _Proposed: single currency, NUMERIC(10,2)._

If you prefer different choices, I will adjust before Phase 1.

## 11. Acceptance Criteria for Phase 0

- Architecture documented with clear module boundaries and request flow.
- Entities, relationships, and constraints defined.
- API contracts specified for all required endpoints.
- Edge cases and business rules enumerated.
- Testing strategy defined (TDD, integration, concurrency, regression).
- Security considerations identified.
- Phase plan with sequencing and deliverables prepared.
- No implementation code written.
