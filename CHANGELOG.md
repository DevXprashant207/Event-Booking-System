# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Phase 0 - Requirement Analysis & Architecture (2026-12-10)

- Added `ARCHITECTURE.md` with system design, module boundaries, security, and concurrency strategy.
- Added `DATABASE_SCHEMA.md` with ER diagram, table definitions, constraints, and transaction notes.
- Added `API_ENDPOINT_SPECIFICATION.md` with endpoint contracts, validation, and error mapping.
- Added `PHASE_PLAN.md` with phase-wise execution and exit criteria.
- Added initial project documentation (`README.md`, `TESTING.md`, `IMPLEMENTATION_PROGRESS.md`).
- No implementation code added.

### Phase 1 - Project Setup (2026-12-10)

- Initialized Node.js + TypeScript project with strict compiler settings.
- Configured Express app with health endpoint (`GET /health`).
- Added environment validation using Zod (`src/config/env.ts`).
- Added centralized error handling middleware and `AppError` base class.
- Set up ESLint + Prettier.
- Set up Jest + Supertest integration tests.
- Initialized Prisma scaffold (`prisma/schema.prisma`) and PostgreSQL Docker Compose config.
- Added `.env.example` and npm scripts for dev/build/test/lint/format/prisma.
- Verified: tests pass, lint passes, TypeScript build passes.

### Phase 2 - Database Design & Setup (2026-12-10)

- Added Prisma models for `User`, `Event`, and `Booking` with UUID PKs, relations, enums, and indexes.
- Added initial SQL migration (`0001_init`) and integrity-check migration (`0002_add_checks`).
- Added idempotent admin seed script (`prisma/seed.ts`) using env credentials and bcrypt hash.
- Added integration tests for DB connectivity, unique constraints, FK constraints, booking creation, invalid enum safety, and seed idempotency.
- Verified migrations apply to PostgreSQL test DB and all tests pass.

### Phase 3 - Authentication & Authorization (2026-12-10)

- Implemented user registration (`POST /api/auth/register`) with bcrypt password hashing and USER-only role enforcement.
- Implemented login (`POST /api/auth/login`) with JWT issuance.
- Added JWT signing/verification utilities and auth middleware for protected routes.
- Added role-based authorization middleware and admin-only verification endpoint.
- Implemented Google OAuth 2.0 start/callback endpoints with server-side state validation and safe account linking (verified email only).
- Added integration tests for auth success/failure cases, token validation/expiry, RBAC, and Google OAuth flows (mocked Google HTTP calls).
- Refactored env/prisma/jwt/password initialization to lazy loading to avoid import-time env coupling in tests.

### Phase 4 - Event Management APIs (2026-12-10)

- Implemented event endpoints: create (admin), list upcoming, search/filter, get by id, update (admin), delete (admin soft-delete).
- Added Zod validation for event payloads/params/query filters.
- Enforced unique event code handling on create/update (409 `DUPLICATE_EVENT_CODE`).
- Added integration tests for RBAC, validation, duplicate codes, upcoming-only listing, and search filters (name/venue/category/date/price/combined).

### Phase 5 - Ticket Booking System (2026-12-11)

- Implemented ticket booking endpoint (`POST /api/events/:id/book`) with transactional seat decrement and booking creation.
- Implemented admin add-seats endpoint (`POST /api/events/:id/add-seats`).
- Implemented user bookings endpoint (`GET /api/bookings/me`).
- Enforced booking rules: integer tickets >= 1, upcoming event only, sufficient seats, total price snapshot at booking time.
- Prevented overselling using atomic conditional seat update inside Prisma transaction; added concurrency integration test.

### Phase 6 - Booking Cancellation (2026-12-11)

- Implemented booking cancellation endpoint (`POST /api/bookings/:id/cancel`).
- Enforced owner-only cancellation, pre-event-start rule, and double-cancel prevention.
- Restored seats transactionally when a booking is cancelled and preserved cancelled bookings in history.
- Added integration tests for success, ownership denial, admin non-bypass, post-start rejection, double cancel, and state integrity.

### Phase 7 - Integration & Security Testing (2026-12-11)

- Added end-to-end integration tests covering user and admin journeys.
- Added security-focused tests for unauthorized access, invalid tokens, malformed JSON, invalid UUID/payload inputs, and SQLi-like query handling.
- Verified DB integrity across failed/successful booking and cancellation flows.
- Improved error handling for malformed JSON bodies (`400 INVALID_JSON`) discovered during security testing.

### Phase 8 - Documentation & API Tooling (2026-12-11)

- Added Swagger/OpenAPI documentation serving (`/api-docs`, `/api-docs.json`).
- Added exportable Postman collection with `baseUrl`, `userToken`, `adminToken` (and `eventId`, `bookingId`) variables.
- Updated README/API documentation with Swagger and Postman usage.
- Note: CORS tightening intentionally deferred until after frontend development (per user direction).
