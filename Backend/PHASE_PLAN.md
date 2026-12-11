# Phase Plan

## Execution Rules

- Work on **one phase at a time**.
- Follow **TDD Red-Green-Refactor** for every feature.
- Do not start next phase without explicit user approval: `APPROVE PHASE X`.
- After each phase: run tests/lint/build, verify, update docs, provide completion report.

## Phase 0: Requirement Analysis & Architecture (Current)

**Status:** In progress (awaiting review/approval)

### Tasks

- Analyze functional and business requirements
- Define architecture and module boundaries
- Define DB schema and ER model
- Define API contracts
- Identify edge cases, security concerns, and testing strategy

### Deliverables

- `ARCHITECTURE.md`
- `DATABASE_SCHEMA.md`
- `API_ENDPOINT_SPECIFICATION.md`
- `PHASE_PLAN.md`

### Exit Criteria

- All required endpoints and rules mapped
- Concurrency/integrity approach defined
- No implementation code written
- User approves Phase 0

## Phase 1: Project Setup

### Scope

- Node.js + TypeScript + Express scaffold
- Strict TS, ESLint, Prettier
- Env validation config
- Prisma + PostgreSQL config scaffolding
- Jest + Supertest setup
- Health endpoint

### Tests (TDD)

- Health endpoint returns 200
- App boots with valid config
- Invalid env config fails fast with clear error
- TS compile/lint/test scripts pass

### Deliverables

- Working skeleton, scripts, `.env.example`, initial passing tests

## Phase 2: Database Design & Setup

### Scope

- Prisma schema for User/Event/Booking
- Migrations, constraints, indexes
- Docker Compose for Postgres (dev/test)
- Seed script (admin + optional sample data)

### Tests

- DB connection/migration tests
- Unique constraints (email/eventCode)
- FK integrity
- Invalid operations fail safely

### Deliverables

- `schema.prisma`, migrations, seed, DB docs updated

## Phase 3: Authentication & Authorization

### Scope

- Register/login endpoints
- bcrypt hashing
- JWT issue/verify/expiry
- Auth + RBAC middleware
- Google OAuth 2.0 flow and safe account linking
- Admin seeded (not public)

### Tests

- Register success/duplicate email
- Login success/failure
- Token valid/invalid/expired
- Protected route access control
- USER blocked from ADMIN routes
- Google OAuth success/failure/linking cases

### Deliverables

- Auth module, passing tests, OAuth docs

## Phase 4: Event Management APIs

### Scope

- Admin create/update/delete events
- Public list upcoming events
- Public search/filter
- Validation and unique eventCode enforcement

### Tests

- Role-based access
- Duplicate code rejection (create/update)
- Validation errors
- Search filters individually and combined
- Upcoming-only listing behavior

### Deliverables

- Events module, API tests, Swagger for event endpoints

## Phase 5: Ticket Booking System

### Scope

- Book tickets endpoint
- Total price calculation at booking time
- Transactional seat decrement + booking creation
- Concurrency-safe booking (no overselling)
- Add seats (admin)

### Tests

- Success booking
- Invalid ticket counts (0, negative, decimal, missing)
- Insufficient seats / past event
- Correct seat and price updates
- Concurrent booking attempts do not oversell
- Transaction rollback on failure

### Deliverables

- Booking module, concurrency test evidence, integrity verification

## Phase 6: Booking Cancellation

### Scope

- Cancel booking endpoint
- Ownership checks
- Pre-start-time check
- Transactional status change + seat restoration
- Double-cancel prevention

### Tests

- Owner can cancel
- Non-owner forbidden
- After event start rejected
- Double cancellation rejected
- Seats restored exactly once
- History retained

### Deliverables

- Cancellation flow, passing tests

## Phase 7: Integration & Security Testing

### Scope

- End-to-end journeys (user/admin)
- Security hardening review (headers/CORS/validation/errors)
- OAuth callback/security checks
- DB integrity/transaction checks

### Tests

- E2E flows
- Unauthorized/malicious input cases
- Regression suite

### Deliverables

- Integration/security report, bug/regression log

## Phase 8: Documentation & Production Readiness

### Scope

- Final Swagger/README/env docs
- Docker production setup
- Structured logging + graceful shutdown
- Health checks
- Build/migration/deploy instructions

### Tests

- Full suite + coverage
- Build passes
- Migration/deploy smoke verification
- Docker startup smoke test

### Deliverables

- Production-ready backend + final docs/report

## Documentation to Maintain (All Phases)

- `README.md`
- `ARCHITECTURE.md`
- `API_DOCUMENTATION.md` (or Swagger source + generated docs)
- `DATABASE_SCHEMA.md`
- `TESTING.md`
- `CHANGELOG.md`
- `IMPLEMENTATION_PROGRESS.md`

## Current Phase 0 Notes / Decisions Needed

- Confirm event delete strategy: **soft delete (recommended)** vs block hard delete.
- Confirm OAuth mode: **server redirect/callback flow (recommended)**; optionally also support ID-token exchange endpoint.
- Confirm token strategy: **JWT access token only (recommended)** for this scope.

No implementation will begin until Phase 0 is approved.
