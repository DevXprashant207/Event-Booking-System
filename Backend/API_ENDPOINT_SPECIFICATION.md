# API Endpoint Specification

## 1. Conventions

- **Base URL:** `/api`
- **Content-Type:** `application/json`
- **Auth:** `Authorization: Bearer <JWT>` for protected endpoints
- **Timestamps:** ISO 8601 UTC
- **Money:** decimal numbers (2 decimal places)

### Standard Success Response

```json
{
  "success": true,
  "data": {}
}
```

### Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": []
  }
}
```

### Common Status Codes

- 200 OK
- 201 Created
- 400 Bad Request (malformed input)
- 401 Unauthorized (missing/invalid/expired token)
- 403 Forbidden (valid token but insufficient role/ownership)
- 404 Not Found
- 409 Conflict (duplicate/invalid state like duplicate event code, double cancel)
- 422 Unprocessable Entity (validation errors)
- 500 Internal Server Error

## 2. Authentication & Users

### 2.1 Register

- **POST** `/api/auth/register`
- **Access:** Public
- **Purpose:** Register a new user (role always USER)

**Request body**

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "StrongPass123!"
}
```

**Validation**

- name: required, string, reasonable length
- email: required, valid email, normalized to lowercase
- password: required, min length (e.g. 8), complexity rules as configured

**Responses**

- 201: user created (no password hash returned) + optional auth token
- 409: email already registered
- 422: validation error

**Security notes**

- Ignores/rejects any `role` field from client.
- Password hashed with bcrypt.

### 2.2 Login

- **POST** `/api/auth/login`
- **Access:** Public

**Request body**

```json
{
  "email": "jane@example.com",
  "password": "StrongPass123!"
}
```

**Responses**

- 200: `{ token, user }`
- 401: invalid credentials (do not reveal whether email exists)
- 422: validation error

### 2.3 Google OAuth Start

- **GET** `/api/auth/google`
- **Access:** Public
- **Purpose:** Redirect user to Google consent screen

**Response**

- 302 redirect to Google OAuth URL

### 2.4 Google OAuth Callback

- **GET** `/api/auth/google/callback`
- **Access:** Public (Google redirect)
- **Purpose:** Handle Google callback, create/link user, issue JWT

**Responses**

- 200 (or 302 to frontend with token based on config): `{ token, user }`
- 401/400: invalid OAuth state/code
- 409: account linking conflict (if any)

**Notes**

- Only verified Google emails are trusted for linking.
- Public OAuth flow never creates ADMIN.

### 2.5 Current User (recommended)

- **GET** `/api/auth/me`
- **Access:** Authenticated
- **Purpose:** Return current user profile (useful for clients/tests)

**Responses**

- 200: user profile
- 401: unauthenticated

## 3. Events

### 3.1 Create Event (Admin)

- **POST** `/api/events`
- **Access:** ADMIN only

**Request body**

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

**Validation**

- eventCode: required, unique, trimmed, safe charset/length
- name/venue/category: required strings
- eventDateTime: required ISO date, must be valid
- ticketPrice: number >= 0
- availableSeats: integer >= 0

**Responses**

- 201: created event
- 401/403: auth/role failure
- 409: duplicate event code
- 422: validation error

### 3.2 List Upcoming Events

- **GET** `/api/events`
- **Access:** Public
- **Purpose:** List upcoming (future, not deleted) events

**Query params (optional)**

- `page` (default 1)
- `limit` (default 20, max 100)
- `sort` (default `eventDateTime:asc`)

**Responses**

- 200: paginated list of upcoming events

### 3.3 Search Events

- **GET** `/api/events/search`
- **Access:** Public

**Query params (all optional, combinable)**

- `name` (partial match, case-insensitive)
- `venue` (partial match, case-insensitive)
- `category` (exact or case-insensitive match)
- `dateFrom` (ISO date/time)
- `dateTo` (ISO date/time)
- `minPrice` (>= 0)
- `maxPrice` (>= 0)
- `page`, `limit`

**Responses**

- 200: matching events (paginated)
- 422: invalid query params (e.g. minPrice > maxPrice, invalid dates)

**Notes**

- Search returns upcoming events by default unless explicitly specified otherwise (proposed: upcoming only; can be confirmed).

### 3.4 Get Event by ID (recommended)

- **GET** `/api/events/:id`
- **Access:** Public

**Responses**

- 200: event
- 404: not found

### 3.5 Update Event (Admin)

- **PUT** `/api/events/:id`
- **Access:** ADMIN only

**Request body** (full or partial depending on implementation; will be documented)

```json
{
  "name": "Updated Name",
  "ticketPrice": 1800.0
}
```

**Responses**

- 200: updated event
- 401/403: auth/role failure
- 404: event not found
- 409: event code update conflicts with existing code
- 422: validation error

**Business rules**

- Updating event code must respect uniqueness.
- If seats/pricing are updated, existing bookings keep their stored totalPrice (snapshot).

### 3.6 Delete Event (Admin)

- **DELETE** `/api/events/:id`
- **Access:** ADMIN only

**Responses**

- 200/204: deleted/archived
- 401/403: auth/role failure
- 404: event not found

**Notes**

- Recommended implementation: soft delete/archive to preserve booking history.

## 4. Bookings

### 4.1 Book Tickets

- **POST** `/api/events/:id/book`
- **Access:** Authenticated (USER or ADMIN as authenticated user; role not restricted unless specified)

**Request body**

```json
{
  "tickets": 2
}
```

**Validation / rules**

- tickets: required, integer, >= 1
- event must exist and not be deleted
- event must be in the future
- tickets <= availableSeats
- request must be transactionally safe

**Success response (201)**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "tickets": 2,
    "totalPrice": 3000.0,
    "status": "CONFIRMED",
    "bookedAt": "2026-12-10T10:00:00Z"
  }
}
```

**Error responses**

- 400/422: invalid ticket count (missing, 0, negative, decimal, wrong type)
- 401: unauthenticated
- 404: event not found
- 409: insufficient seats / cannot book (state conflict)
- 422: booking past event (or 409; will be consistent and documented)

### 4.2 Add Seats (Admin)

- **POST** `/api/events/:id/add-seats`
- **Access:** ADMIN only

**Request body**

```json
{
  "seats": 50
}
```

**Validation / rules**

- seats: required, integer, >= 1
- event must exist

**Responses**

- 200: updated event seat counts
- 401/403: auth/role failure
- 404: event not found
- 422: invalid seats value

**Effect**

- `availableSeats += seats`
- `totalSeats += seats` (recommended to keep capacity consistent)

### 4.3 Get My Bookings

- **GET** `/api/bookings/me`
- **Access:** Authenticated

**Query params (optional)**

- `page`, `limit`
- `status` (CONFIRMED/CANCELLED)

**Responses**

- 200: list of user's bookings (optionally including event summary)
- 401: unauthenticated

### 4.4 Cancel Booking

- **POST** `/api/bookings/:id/cancel`
- **Access:** Authenticated (booking owner only)

**Request body**

- none

**Rules**

- booking must exist
- requester must own booking
- booking must be CONFIRMED
- event must not have started
- cancellation restores exactly `booking.tickets` seats
- cannot cancel twice

**Success response (200)**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "CANCELLED",
    "cancelledAt": "2026-12-10T11:00:00Z"
  }
}
```

**Error responses**

- 401: unauthenticated
- 403: not booking owner
- 404: booking not found
- 409: already cancelled / event already started / invalid state

## 5. System

### 5.1 Health Check

- **GET** `/health`
- **Access:** Public

**Response (200)**

```json
{
  "success": true,
  "data": {
    "status": "ok"
  }
}
```

## 6. Endpoint-to-Requirement Mapping

- User registration/login/JWT/protected routes: 2.1, 2.2, auth middleware
- Google OAuth: 2.3, 2.4
- Event CRUD/list/search: 3.1-3.6
- Booking: 4.1
- Add seats (admin): 4.2
- My bookings: 4.3
- Cancel booking: 4.4

## 7. Validation & Error Codes (Planned)

Examples (final list may expand during implementation):

- `VALIDATION_ERROR`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `DUPLICATE_EMAIL`
- `DUPLICATE_EVENT_CODE`
- `INVALID_CREDENTIALS`
- `EVENT_NOT_BOOKABLE`
- `INSUFFICIENT_SEATS`
- `BOOKING_ALREADY_CANCELLED`
- `BOOKING_NOT_CANCELLABLE`
- `INTERNAL_SERVER_ERROR`

All codes will be documented in Swagger and README.
