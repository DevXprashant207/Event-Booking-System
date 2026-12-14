# Eventix – OpenCode Prompt Notes

These are cleaned and reconstructed prompt notes grouped by task for readability. They are not a verbatim chat export or a record of separate messages actually sent. Keep the original OpenCode and Kilo exports alongside these notes for assessment verification. No credentials are included.

## OpenCode

### Backend development

1. Review the requirements and plan the backend architecture, database schema, APIs and testing approach before coding.
2. Use Node.js, TypeScript, Express, PostgreSQL and Prisma. Set up Docker and environment validation.
3. Implement registration and login using JWT and bcrypt. Add Google OAuth and ADMIN/USER roles.
4. Build event CRUD, upcoming event listing and seat management. Restrict management to admins.
5. Implement ticket booking using transactions and conditional seat updates to prevent overselling.
6. Add booking cancellation and restore seats safely. Prevent cancellation after the event starts.
7. Follow TDD with Jest and Supertest. Add validation, centralized error handling and secure defaults.
8. Work phase by phase, verify each phase and wait for approval before continuing.
9. Create phase-wise Git commits with clear messages.
10. Investigate the Prisma user creation error and explain how to run the database seed with the correct DATABASE_URL.
11. Complete integration and security tests. Leave CORS configuration until frontend integration.
12. Add Swagger documentation and a Postman collection with baseUrl, userToken and adminToken variables. Update the architecture, database, API and testing documentation.

### Frontend development

13. Inspect the backend first and plan a separate React frontend without breaking existing APIs.
14. Use React, TypeScript, Vite, Tailwind, React Router, Axios, TanStack Query, Framer Motion and Three.js.
15. Build login, registration and Google sign-in pages using the existing backend APIs. Explain the OAuth setup requirements.
16. Build event listing, search, event details, ticket booking, my bookings and cancellation pages.
17. Create an admin dashboard for managing events. Use real API data and handle loading, errors and empty states.
18. Design a premium dark event-booking website with real event images and a subtle 3D ticket in the hero section.
19. Improve navbar, search, featured events, categories, stats, calls to action and footer. Keep the design responsive.
20. Fix spacing, alignment, image consistency and 3D overflow without changing business logic.
21. Investigate the PostgreSQL connection errors during login and registration. Recheck after Docker starts.
22. Check the admin login setup without exposing credentials.
23. Fix authentication across browser tabs and refreshes. Use secure session handling and synchronize logout.
24. Replace the standalone logout button with a profile dropdown showing the user's name, email and logout action.
25. Review TDD, code quality, Git commits, AI usage disclosure, test reports and submission requirements. Fix what is possible and update documentation.

## Master prompts from the supplied OpenCode history

These are retained from the supplied cleaned history, not verified verbatim exports.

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
- Roles: `ADMIN`, `USER` (default USER)
- Admin-only event creation
- Users can browse/book/cancel own bookings; admins can access admin endpoints
- Never expose password hashes/secrets

### Event management

- Event fields: `eventCode` (unique), `name`, `venue`, `dateTime`, `ticketPrice`, `totalSeats`, `availableSeats`, `createdAt`, `updatedAt`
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
- Docs: `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `TESTING.md`, setup instructions

## 6. Working style

- Start with Phase 0 planning (architecture/schema/API/testing/roadmap), then wait for approval before coding.
- Implement phase-by-phase with verification and stop for approval at each phase.

---

# Master Prompt: Build a Premium 3D Event Ticket Booking Frontend

Act as a Senior Frontend Engineer, UI/UX Designer, 3D Web Designer, and Frontend QA Engineer.

Build a premium, production-quality, fully responsive frontend for the Event Ticket Booking System inside this existing project, without breaking the backend.

## Key requirements

- Create a `frontend/` folder in the project root (do not build inside backend folder).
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
