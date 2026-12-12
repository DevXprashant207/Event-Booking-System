# Event Ticket Booking System

A full-stack event ticket booking platform built with a Node.js/TypeScript backend and a React/TypeScript frontend.

The system supports:
- User registration/login (JWT auth)
- Google OAuth sign-in (end-to-end)
- Event browsing/search/detail views
- Ticket booking and booking cancellation
- Admin event management (create/update/delete/add seats)
- Role-based access control (USER / ADMIN)

## Tech Stack

### Backend (`Backend/`)
- Node.js + TypeScript (strict)
- Express.js
- PostgreSQL + Prisma ORM
- JWT authentication + bcrypt
- Google OAuth 2.0
- Zod validation
- Jest + Supertest (integration/unit-style API tests)
- Swagger/OpenAPI + Postman collection
- Docker (PostgreSQL)

### Frontend (`frontend/`)
- React + TypeScript + Vite
- Tailwind CSS
- React Router
- Axios
- TanStack Query
- Framer Motion + Three.js / React Three Fiber (landing hero visual)
- Lucide icons
- Vitest + Testing Library

## Project Structure

```text
.
├── Backend/                 # Express + Prisma API
│   ├── src/
│   ├── prisma/
│   ├── tests/
│   └── README.md
├── frontend/                # React + Vite UI
│   ├── src/
│   └── README.md
├── prompts/                 # AI chat/export history (see folder README)
├── TEST_REPORT.md           # Latest test run summary
└── README.md
```

## Local Setup & Run (Backend + Frontend)

### Prerequisites
- Node.js 20+
- npm
- Docker (for local PostgreSQL)

### 1. Clone and install

```bash
git clone https://github.com/DevXprashant207/Event-Booking-System.git
cd Event-Booking-System
```

Install backend deps:
```bash
cd Backend
npm install
```

Install frontend deps:
```bash
cd ../frontend
npm install
```

### 2. Configure environment

Backend:
```bash
cd ../Backend
cp .env.example .env
```

Update `Backend/.env` values as needed (DB/JWT/Google OAuth/admin seed). Important keys:
- `DATABASE_URL`
- `JWT_SECRET`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL`
- `FRONTEND_URL` (default `http://localhost:5173`)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` (seeded admin)

Frontend:
```bash
cd ../frontend
cp .env.example .env
```

`frontend/.env` should point to backend:
```env
VITE_API_BASE_URL=http://localhost:3000
```

### 3. Start PostgreSQL

```bash
cd ../Backend
docker compose up -d
```

### 4. Run migrations + seed (backend)

```bash
cd ../Backend
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 5. Start backend API

```bash
cd ../Backend
npm run dev
```

Backend runs on `http://localhost:3000`
- Health: `GET /health`
- Swagger UI: `http://localhost:3000/api-docs`
- OpenAPI JSON: `http://localhost:3000/api-docs.json`

### 6. Start frontend

```bash
cd ../frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

## Default Admin Credentials (local seed)
- Email: `admin@example.com`
- Password: `ChangeMe123!`

(From `Backend/.env` / seed config; change for real deployments.)

## Authentication Notes (Important)
- Auth is cookie-based for browser sessions (HttpOnly cookie) so login works across tabs in the same browser.
- Backend also accepts Bearer tokens for API/testing compatibility.
- Frontend uses `withCredentials` and `/api/auth/me` to restore session on refresh.
- Logout clears server cookie and broadcasts logout across tabs.

## API Docs / Postman
- Swagger UI: `http://localhost:3000/api-docs`
- Postman collection: `Backend/postman/Event-Booking-System.postman_collection.json`

## Tests / Quality

### Backend
```bash
cd Backend
npm run lint
npm run build
npm test
```

### Frontend
```bash
cd frontend
npm run lint
npm run test
npm run build
```

See `TEST_REPORT.md` for the latest recorded run results.

## Screenshots
Add screenshots of the running application here (home page, login, events, booking flow, admin dashboard).

Suggested filenames (place in a `screenshots/` folder):
- `screenshots/home.png`
- `screenshots/login.png`
- `screenshots/events.png`
- `screenshots/event-detail-booking.png`
- `screenshots/bookings.png`
- `screenshots/admin-dashboard.png`

> Note: Screenshots should be captured from the running app before submission.

## My AI Usage

### Which AI tools I used
- **OpenCode (AI coding agent in terminal)** with model **Big Pickle (`opencode/big-pickle`)** for implementation, debugging, refactoring, and test updates.
- **GitHub Copilot / Claude co-author traces in earlier commits** are present in git history for some earlier backend commits (see commit messages with `Co-authored-by`).

### How I used them
- Used AI to inspect the existing codebase and trace auth/session flow (frontend `sessionStorage` token + backend Bearer-only auth) to identify why login did not persist across tabs.
- Used AI to implement cookie-based auth support in backend (`cookie-parser`, auth cookie helper, CORS credentials, `/api/auth/logout`, cookie set/clear on login/register/OAuth callback) while keeping Bearer compatibility for existing API tests.
- Used AI to update frontend auth state management to cookie-session + `/api/auth/me` bootstrap and cross-tab sync (`BroadcastChannel` + `storage` event).
- Used AI to replace the navbar logout button with a profile dropdown (avatar/initials, name/email, bookings/admin links, logout).
- Used AI to update/fix integration tests affected by the OAuth redirect + cookie-session behavior and re-run backend/frontend tests.
- Used AI to generate documentation artifacts (this README structure, test report summary).

### Reflection on AI impact
- AI sped up cross-file tracing (frontend + backend auth flow) and reduced manual boilerplate for UI/state changes.
- The main risk was behavioral regressions (OAuth callback contract changed from JSON to redirect/cookie flow), so I used existing tests and reran suites to catch mismatches.
- I still validated changes by running lint/build/tests and checking actual failing assertions before finalizing fixes.

## Submission Notes / Compliance Checklist
- [x] Public Git repository / source included
- [x] Root README with setup for backend + frontend
- [x] "My AI Usage" section included
- [x] Test report included (`TEST_REPORT.md`)
- [ ] Screenshots added (must be captured from running app)
- [ ] `prompts/` contains full exported chat history for every AI session used (required; do not summarize/edit)
- [ ] All AI-assisted commits include co-author trailer (some historical commits do; ensure future commits do)

## Notes on TDD / Commit History
The repository contains tests across backend modules and integration flows. Some commits show test-first/test-focused work, but the full Red-Green-Refactor sequence is not perfectly explicit for every change in historical commits. For future changes, keep commits split into red (failing test), green (minimal pass), refactor.

