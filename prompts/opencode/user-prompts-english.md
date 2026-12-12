# OpenCode User Prompts (English, cleaned)

This file lists the user prompts I gave in the OpenCode session, rewritten clearly in English for readability.
Sensitive credentials/secrets were redacted.

> Note: The full unedited OpenCode session export is also included in this folder as split JSONL parts (`../opencode-session-ses_.../`).

## Prompt 1 (seq 5)

# Master Prompt: Event Ticket Booking System – Backend Development

## 1. Role & Responsibility
Act as a Senior Backend Engineer, Software Architect, and QA Engineer.

Build a complete, production-quality backend for an Event Ticket Booking System using Node.js + TypeScript and a SQL database.

The system must support:
- Secure authentication (JWT + Google OAuth 2.0)
- Role-based access control (Admin / User)
- Event management
- Safe ticket booking with concurrency protection
- Booking management and cancellation

The project must follow Test-Driven Development (TDD), clean architecture, and production-readiness best practices.

## 2. Mandatory Tech Stack
Do not replace these without explicit approval:
- Node.js, TypeScript (strict), Express.js, PostgreSQL (preferred), Prisma ORM
- JWT auth, Google OAuth 2.0, bcrypt
- Zod (or Joi) validation
- Jest + Supertest
- Swagger/OpenAPI (swagger-ui-express / openapi)
- Docker

## 3. Core Product Requirements
### Authentication & authorization
- User registration/login, JWT-protected routes
- Google sign-in
- Roles: `ADMIN`, `USER` (default USER)
- Admin-only event creation
- Users can browse/book/cancel own bookings; admins can access admin endpoints
- Never expose password hashes/secrets

### Event management
- Event fields: `eventCode` (unique), `name`, `venue`, `dateTime`, `ticketPrice`, `totalSeats`, `availableSeats`, `createdAt`, `updatedAt`
- Admin CRUD + add seats
- Admin cannot reduce total seats below already booked seats
- Public can browse upcoming events

### Booking
- Booking fields: booking id, userId, eventId, tickets, totalPrice, status (`CONFIRMED/CANCELLED`), timestamps
- Auth required, atomic seat deduction, prevent overselling/negative seats, transaction-safe
- Cancellation restores seats atomically and respects policy (no cancel after event starts)

## 4. Non-Functional / Engineering
- TDD workflow and strong test coverage
- Clean architecture, SOLID, centralized error handling, validation, logging
- No hardcoded secrets, env validation, secure defaults

## 5. Required deliverables/docs
- Backend codebase, tests, OpenAPI docs, Docker support
- Docs: `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `TESTING.md`, setup instructions

## 6. Working style
- Start with Phase 0 planning (architecture/schema/API/testing/roadmap), then wait for approval before coding.
- Implement phase-by-phase with verification and stop for approval at each phase.

## Prompt 2 (seq 82)

Approve Phase 0.

## Prompt 3 (seq 517)

Approve Phase 1.

## Prompt 4 (seq 794)

Approve Phase 2.

## Prompt 5 (seq 1227)

Approve Phase 3.

## Prompt 6 (seq 1442)

Approve Phase 4.

## Prompt 7 (seq 1596)

Can you create phase-wise commits for the work completed so far?

## Prompt 8 (seq 1826)

Please check this. (Screenshot attached in the original chat.)

## Prompt 9 (seq 1858)

I got this response: `{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"Invalid prisma.user.create() invocation ..."}}` (full error shared in chat). Please investigate and fix it.

## Prompt 10 (seq 1939)

I tried running the seed command with environment variables, but it failed because DATABASE_URL is missing. How should I run it correctly?

## Prompt 11 (seq 1960)

Approve Phase 5.

## Prompt 12 (seq 1979)

Start Phase 6.

## Prompt 13 (seq 2140)

Approve Phase 6 and start working on Phase 7.

## Prompt 14 (seq 2251)

We will handle CORS only after frontend development. Also start Phase 8 and create Swagger/OpenAPI docs and a Postman collection.

## Prompt 15 (seq 2264)

Approve Phase 7 and start Phase 8. Yes, include `baseUrl`, `userToken`, and `adminToken` in the Postman collection.

## Prompt 16 (seq 2465)

Please create phase-wise commits.

## Prompt 17 (seq 2532)

# Master Prompt: Build a Premium 3D Event Ticket Booking Frontend

Act as a Senior Frontend Engineer, UI/UX Designer, 3D Web Designer, and Frontend QA Engineer.

Build a premium, production-quality, fully responsive frontend for the Event Ticket Booking System inside this existing project, without breaking the backend.

## Key requirements
- Create a `frontend/` folder in the project root (do not build inside backend folder).
- Keep backend running and unchanged unless a small frontend-integration fix is absolutely necessary (ask before backend changes).
- Use the real backend APIs and real data (no fake/mock data to hide broken integration).
- Build a premium 3D landing page and complete frontend flows (auth, events, booking, admin).
- Use React + TypeScript + Vite + Tailwind + React Router + Axios + TanStack Query + Framer Motion + Three.js ecosystem.
- Follow TDD-minded workflow where practical, with tests and docs.
- Inspect backend first (Phase 0), propose frontend plan, then implement phase-by-phase with approval gates.

## Must include
- Premium landing page with strong hero + real 3D element (not decorative noise)
- Responsive UI (desktop/tablet/mobile)
- Auth pages (login/register/google)
- Event listing/detail/search
- Booking flow + my bookings + cancellation
- Admin event management UI
- API integration, error/loading/empty states
- README updates and frontend test report

## Prompt 18 (seq 2599)

I have created the backend and frontend. Please check the backend once to make sure everything is running properly. Also give me the credentials/setup details I need for Google OAuth.

## Prompt 19 (seq 2672)

Here is the Google OAuth JSON credential payload (redacted). Please configure/use it for Google sign-in setup.

## Prompt 20 (seq 2721)

I’ve configured it. Please start.

## Prompt 21 (seq 2734)

Approve Phase 0. Structure: option 1. OAuth UX: option 1. Token storage: option 1.

## Prompt 22 (seq 2786)

Hey, why are you stuck?

## Prompt 23 (seq 3363)

# UI Redesign Task — Eventix Premium Experience

Act as a Senior Product Designer, Creative UI Engineer, and Premium SaaS Website Specialist.

Redesign the current Eventix frontend into a premium, cinematic, modern event-booking website (not a generic template). Keep the existing backend/API integration working.

### Design direction
- Dark luxury event-tech aesthetic
- Premium typography and spacing
- Real event photography (Unsplash) instead of abstract placeholders
- Strong hero with search + featured event/ticket visual
- 3D ticket visual only in hero (subtle, premium, not childish)

### Sections to redesign
- Navbar, Hero, Search, Stats, Featured Events, Categories, How it works, Trust/CTA, Footer
- Use existing backend event APIs for featured listings where possible
- Fully responsive and polished

## Prompt 24 (seq 3520)

ROLE: Senior Product Designer + Frontend Engineer (Linear/Stripe/Apple/Ticketmaster-premium level)

Completely redesign the Eventix frontend with a premium dark-luxury style and real event imagery.

### Goals
- Make it look like a real funded product
- Replace abstract/empty visuals with real Unsplash event photos
- Keep all existing functionality, routes, and backend integrations intact
- No fake APIs/data

### Design system / sections
- Specific color palette, typography, spacing, shadows
- Navbar, hero (with 3D ticket only), search, stats, featured events, categories, how-it-works, testimonials, final CTA, footer
- Responsive behavior and motion guidelines included

## Prompt 25 (seq 3849)

Task: UI-only alignment and polish pass on the existing Eventix frontend.

Constraints:
- Do NOT rewrite backend/API/routes/state/auth/business logic
- Only visual/layout/styling/responsive polish

Requirements:
- Fix container width/alignment consistency (same max width/padding)
- Fix hero alignment (badge/heading/subtext/CTA/search)
- Improve featured event cards and image consistency
- Make 3D ticket clean/premium (no overflow/clutter)
- Polish search/filter, sections, buttons, footer
- Keep responsive behavior clean on desktop/tablet/mobile

## Prompt 26 (seq 4105)

I’m getting this Prisma error on login/register: `Invalid prisma.user.findUnique() ... Can't reach database server at localhost:5432`. Please fix it.

## Prompt 27 (seq 4192)

I’m getting the same Prisma DB connection error again (`Can't reach database server at localhost:5432`) during login. Please investigate.

## Prompt 28 (seq 4248)

I’m getting a similar Prisma error during registration (`prisma.user.create()` can’t reach DB at localhost:5432). Please fix the DB connection issue.

## Prompt 29 (seq 4380)

Docker is up now.

## Prompt 30 (seq 4924)

Please share the admin login credentials.

## Prompt 31 (seq 4939)

# UI/UX Improvements & Bug Fixes – Event Booking System

Please implement these improvements:

## 1. Fix cookie/session storage across tabs
Current issue: auth session works in one tab only.
Expected: login persists across tabs, refresh keeps session, logout in one tab logs out all tabs.
Investigate root cause first. Prefer secure cookie-based auth / shared session. Do not expose sensitive tokens to JS unnecessarily.

## 2. Replace current logout UI with profile dropdown
Remove standalone logout button and add a profile/avatar dropdown in navbar showing name, email, avatar/initial, and logout action. Keep it compact and aligned with the UI.

## Prompt 32 (seq 5200)

Check whether this project fully follows these process/technical guidelines.

Guidelines include:
1. TDD (tests before implementation, visible Red-Green-Refactor commit history)
2. Clean coding/SOLID/readability
3. Frequent Git commits with clear messages
4. AI usage policy (AI co-author trailer on AI-assisted commits + README section 'My AI Usage' + be ready to discuss)
5. Deliverables: public repo, README with setup/screenshots/AI usage, test report, prompts folder with full unedited AI chat history, optional deployment
6. Fresh submission rule

If not compliant, fix what is possible now.

## Prompt 33 (seq 5448)

Okay, start. Also split/break the prompts.

## Prompt 34 (current chat)

Please write all the prompts I gave you properly in English. Create an `opencode` folder inside the `prompt/` folder for this, and also include the Kilo prompts/history since I used Kilo as well.
