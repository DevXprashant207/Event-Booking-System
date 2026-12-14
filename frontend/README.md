# Frontend

React and TypeScript single-page application for event discovery, authentication, ticket booking, cancellation, and administrator event management.

## Requirements

- Node.js 22 and npm
- The backend API running at `http://localhost:3000` for local integration

## Local development

From the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/health` to the local backend. `VITE_API_BASE_URL` is optional and defaults to the same origin; do not set it for the standard local setup or production Nginx deployment.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run lint` | Run Oxlint |
| `npm test` | Run Vitest tests |
| `npm run test:e2e` | Run Playwright tests when a Playwright browser setup is available |
| `npm run build` | Type-check and create the production bundle in `dist/` |
| `npm run preview` | Preview the production bundle locally |

The API client uses same-origin `/api` routes and sends credentials for HTTP-only cookie sessions. Production Nginx serves SPA routes with an `index.html` fallback and proxies `/api/*` to the private backend.

## Main areas

- `src/pages/`: home, login/register, events, event details, bookings, and admin screens
- `src/api/` and `src/lib/`: API calls, error handling, and query configuration
- `src/hooks/`: authentication/session state and accessibility helpers
- `src/components/`: shared layout, event, home, and UI components
- `tests/`: Vitest and Testing Library coverage

For repository-level setup, test results, deployment, and screenshots see the [root README](../README.md), [TEST_REPORT.md](../TEST_REPORT.md), and [screenshots/README.md](../screenshots/README.md).
