# Test Report

Date: 2026-12-12 (local run)

## Backend (`Backend/`)

Command:
```bash
npm test
```

Result:
- Test Suites: **12 passed, 12 total**
- Tests: **79 passed, 79 total**
- Snapshots: 0 total
- Time: ~8.5s

Suites covered (integration):
- `auth.test.ts`
- `auth.oauth.test.ts`
- `events.test.ts`
- `bookings.test.ts`
- `booking-cancellation.test.ts`
- `phase7.integration.test.ts`
- `database.test.ts`
- `env.test.ts`
- `health.test.ts`
- `server.test.ts`
- `swagger.test.ts`
- `seed.test.ts` (present in suite list)

Additional checks run:
- `npm run lint` ✅
- `npm run build` ✅

## Frontend (`frontend/`)

Command:
```bash
npm run test
```

Result:
- Test Files: **1 passed, 1 total**
- Tests: **1 passed, 1 total**
- Duration: ~1.1s

Additional checks run:
- `npm run lint` ✅ (2 warnings; no errors)
  - `src/components/layout/Navbar.tsx` set-state-in-effect warning
  - `src/hooks/useAuth.tsx` react-refresh only-export-components warning
- `npm run build` ✅ (chunk size warning for large JS bundles)

## Notes
- Backend full suite is passing after updating OAuth callback tests to match cookie+redirect flow.
- Frontend currently has minimal automated test coverage (smoke test) and should be expanded (component/integration/e2e) for stronger TDD evidence.
