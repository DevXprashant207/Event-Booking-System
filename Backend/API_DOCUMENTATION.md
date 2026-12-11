# API Documentation

Base URL: `http://localhost:3000`

## Swagger / OpenAPI (Phase 8)

- Swagger UI: `GET /api-docs`
- OpenAPI JSON: `GET /api-docs.json`
- Postman collection: `postman/Event-Booking-System.postman_collection.json`
  - Collection variables: `baseUrl`, `userToken`, `adminToken`, `eventId`, `bookingId`
  - Login requests include test scripts that auto-store tokens into collection variables.

## Health

### GET /health

- **Auth:** None
- **Response (200):** `{ "success": true, "data": { "status": "ok" } }`

## Auth

### POST /api/auth/register

- **Auth:** Public
- **Body:** `{ "name": "Jane Doe", "email": "jane@example.com", "password": "StrongPass123!" }`
- **Success (201):** returns `{ token, user }` (role is always `USER`)
- **Errors:** `409 DUPLICATE_EMAIL`, `422 VALIDATION_ERROR`

### POST /api/auth/login

- **Auth:** Public
- **Body:** `{ "email": "jane@example.com", "password": "StrongPass123!" }`
- **Success (200):** returns `{ token, user }`
- **Errors:** `401 INVALID_CREDENTIALS`, `422 VALIDATION_ERROR`

### GET /api/auth/me

- **Auth:** Bearer token
- **Success (200):** returns current user
- **Errors:** `401 UNAUTHORIZED`

### GET /api/auth/admin-check

- **Auth:** Bearer token + ADMIN role
- **Success (200):** `{ "success": true, "data": { "ok": true } }`
- **Errors:** `401 UNAUTHORIZED`, `403 FORBIDDEN`

### Google OAuth

- `GET /api/auth/google` -> 302 redirect to Google consent screen
- `GET /api/auth/google/callback?code=...&state=...` -> 200 with `{ token, user }` on success
- Errors: `400/401/409/500` OAuth-specific codes (see error payload)

## Events

### POST /api/events (Admin only)

- **Auth:** Bearer token (ADMIN)
- **Body:**

```json
{
  "eventCode": "EVT-2026-001",
  "name": "Rock Concert",
  "venue": "City Arena",
  "category": "concert",
  "eventDateTime": "2026-12-31T19:00:00Z",
  "ticketPrice": 1500.0,
  "availableSeats": 500
}
```

- **Success (201):** `{ "success": true, "data": { "event": { ... } } }`
- **Errors:** `401 UNAUTHORIZED`, `403 FORBIDDEN`, `409 DUPLICATE_EVENT_CODE`, `422 VALIDATION_ERROR`

### GET /api/events (Public)

- **Auth:** None
- Lists upcoming, non-deleted events sorted by `eventDateTime` ascending.
- **Success (200):** `{ "success": true, "data": { "events": [ ... ] } }`

### GET /api/events/search (Public)

- **Auth:** None
- **Query params (all optional):** `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`
- **Rules:** returns upcoming, non-deleted matching events; invalid ranges return `422 VALIDATION_ERROR`
- **Example:** `/api/events/search?venue=City%20Arena&minPrice=60&maxPrice=150`
- **Success (200):** `{ "success": true, "data": { "events": [ ... ] } }`

### GET /api/events/:id (Public)

- **Auth:** None
- **Success (200):** `{ "success": true, "data": { "event": { ... } } }`
- **Errors:** `404 EVENT_NOT_FOUND`, `422 VALIDATION_ERROR` (invalid UUID)

### PUT /api/events/:id (Admin only)

- **Auth:** Bearer token (ADMIN)
- **Body:** any subset of event fields (`eventCode`, `name`, `venue`, `category`, `eventDateTime`, `ticketPrice`, `availableSeats`)
- **Success (200):** updated event
- **Errors:** `401/403`, `404 EVENT_NOT_FOUND`, `409 DUPLICATE_EVENT_CODE`, `422 VALIDATION_ERROR`
- **Notes:** updating `eventCode` enforces uniqueness; `availableSeats` update adjusts `totalSeats` while preserving already-sold seats.

### DELETE /api/events/:id (Admin only)

- **Auth:** Bearer token (ADMIN)
- **Behavior:** soft delete (`isDeleted=true`) to preserve booking history
- **Success (200):** `{ "success": true, "data": { "id": "<event-id>" } }`
- **Errors:** `401/403`, `404 EVENT_NOT_FOUND`, `422 VALIDATION_ERROR`

## Planned (Future Phases)

- Booking endpoints (Phase 5/6)
- Swagger/OpenAPI UI (Phase 8 / later)

## Bookings

### POST /api/events/:id/book (Authenticated)

- **Auth:** Bearer token
- **Body:**

```json
{ "tickets": 2 }
```

- **Success (201):**

```json
{
  "success": true,
  "data": {
    "booking": {
      "id": "uuid",
      "userId": "uuid",
      "eventId": "uuid",
      "tickets": 2,
      "totalPrice": 3000.0,
      "status": "CONFIRMED",
      "bookedAt": "2026-12-11T10:00:00.000Z"
    }
  }
}
```

- **Errors:** `401 UNAUTHORIZED`, `404 EVENT_NOT_FOUND`, `409 EVENT_NOT_BOOKABLE` (past event), `409 INSUFFICIENT_SEATS`, `422 VALIDATION_ERROR`

### POST /api/events/:id/add-seats (Admin only)

- **Auth:** Bearer token (ADMIN)
- **Body:**

```json
{ "seats": 50 }
```

- **Success (200):** returns updated event (`availableSeats` and `totalSeats` increased)
- **Errors:** `401/403`, `404 EVENT_NOT_FOUND`, `422 VALIDATION_ERROR`

### GET /api/bookings/me (Authenticated)

- **Auth:** Bearer token
- **Success (200):** `{ "success": true, "data": { "bookings": [ ... ] } }` (includes event summary)
- **Errors:** `401 UNAUTHORIZED`

### POST /api/bookings/:id/cancel (Authenticated, owner only)

- **Auth:** Bearer token
- **Params:** `id` (booking UUID)
- **Rules:** only booking owner can cancel; booking must be `CONFIRMED`; event must not have started; cancellation restores seats exactly once.
- **Success (200):**

```json
{
  "success": true,
  "data": {
    "booking": {
      "id": "uuid",
      "status": "CANCELLED",
      "cancelledAt": "2026-12-11T10:00:00.000Z"
    }
  }
}
```

- **Errors:** `401 UNAUTHORIZED`, `403 FORBIDDEN` (not owner), `404 BOOKING_NOT_FOUND`, `409 BOOKING_ALREADY_CANCELLED`, `409 BOOKING_NOT_CANCELLABLE` (event started), `422 VALIDATION_ERROR`
