# Testing Strategy

## Approach

All features will be developed using **TDD (Red-Green-Refactor)**:

1. **RED** - write a failing test first
2. **GREEN** - implement minimum code to pass
3. **REFACTOR** - improve code while keeping tests green

## Test Types

- **Unit/module tests**: validation, utilities, focused service logic.
- **Integration tests (primary)**: Jest + Supertest against Express app with real PostgreSQL test database.
- **Concurrency tests**: parallel booking requests to verify no overselling.
- **Regression tests**: added for every bug fix.

## Required Coverage Areas

- Positive, negative, boundary, and edge cases
- Successful and unsuccessful API responses
- Auth (valid/invalid/expired token), RBAC, ownership checks
- Business rules (all rules in master prompt)
- Transaction rollback / data integrity

## Test Environment (Planned)

- Separate PostgreSQL test database (`DATABASE_URL_TEST` / test env config)
- Prisma migrations applied before test runs
- Database cleaned/reset between tests
- No in-memory DB replacement for PostgreSQL

## Commands (Planned - Phase 1+)

Will be added once the project is initialized:

- `npm test`
- `npm run test:coverage`
- `npm run lint`
- `npm run build`

## Phase 0 Status

- No implementation code exists yet.
- No automated tests executed (none created; Phase 1 will establish test harness).
- This document will be updated with actual commands and results after each phase.
