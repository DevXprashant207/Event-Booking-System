# Database Schema

## 1. Overview

- **Database:** PostgreSQL
- **ORM:** Prisma
- **Primary keys:** UUID (generated via Prisma `@default(uuid())` / Postgres `uuid`)
- **Timestamps:** UTC `timestamptz`
- **Money:** `NUMERIC(10,2)` via Prisma `Decimal`

The schema is designed to enforce integrity at the database level (unique constraints, FKs) and support transactional booking operations.

## 2. ER Diagram (Logical)

```
+---------------------------+            1        * +---------------------------+
|           User            |------------------------|          Booking          |
+---------------------------+                        +---------------------------+
| id (PK, UUID)             |                        | id (PK, UUID)             |
| name                      |                        | userId (FK -> User.id)    |
| email (UNIQUE)            |                        | eventId (FK -> Event.id)  |
| passwordHash (nullable)   |                        | tickets                   |
| role (USER/ADMIN)         |                        | totalPrice                |
| googleId (UNIQUE, null)   |                        | status (CONFIRMED/CANCEL) |
| provider (LOCAL/GOOGLE)   |                        | createdAt (bookedAt)      |
| createdAt                 |                        | updatedAt                 |
| updatedAt                 |                        +---------------------------+
+---------------------------+                                      *
                                                                   |
                                                                   | *
                                                                   | 1
                                                        +---------------------------+
                                                        |           Event           |
                                                        +---------------------------+
                                                        | id (PK, UUID)             |
                                                        | eventCode (UNIQUE)        |
                                                        | name                      |
                                                        | venue                     |
                                                        | category                  |
                                                        | eventDateTime             |
                                                        | ticketPrice               |
                                                        | totalSeats                |
                                                        | availableSeats            |
                                                        | isDeleted (soft delete)   |
                                                        | createdAt                 |
                                                        | updatedAt                 |
                                                        +---------------------------+
```

Relationships:

- A **User** can have many **Bookings**.
- An **Event** can have many **Bookings**.
- A **Booking** belongs to exactly one User and one Event.

## 3. Table Definitions (Planned)

### 3.1 `users`

| Column        | Type                                  | Constraints               | Notes                                          |
| ------------- | ------------------------------------- | ------------------------- | ---------------------------------------------- |
| id            | UUID                                  | PK, default uuid          |                                                |
| name          | VARCHAR(100)                          | NOT NULL                  |                                                |
| email         | VARCHAR(255)                          | NOT NULL, UNIQUE          | Stored normalized (lowercase)                  |
| password_hash | TEXT                                  | NULLABLE                  | Null for OAuth-only accounts                   |
| role          | ENUM(`USER`,`ADMIN`)                  | NOT NULL, default `USER`  | Admin created via seed only                    |
| google_id     | VARCHAR(255)                          | NULLABLE, UNIQUE          | Google subject/account id                      |
| auth_provider | ENUM(`LOCAL`,`GOOGLE`,`LOCAL_GOOGLE`) | NOT NULL, default `LOCAL` | Tracks linking state (optional simplification) |
| created_at    | TIMESTAMPTZ                           | NOT NULL, default now()   |                                                |
| updated_at    | TIMESTAMPTZ                           | NOT NULL                  | auto-updated                                   |

**Indexes / constraints:**

- Unique: `email`
- Unique: `google_id` (nullable unique)
- Index: `role` (optional)

**Notes:**

- Public registration creates `role=USER` only.
- Initial admin inserted by seed script with secure env credentials.

### 3.2 `events`

| Column          | Type          | Constraints             | Notes                                     |
| --------------- | ------------- | ----------------------- | ----------------------------------------- |
| id              | UUID          | PK, default uuid        |                                           |
| event_code      | VARCHAR(50)   | NOT NULL, UNIQUE        | Business identifier                       |
| name            | VARCHAR(200)  | NOT NULL                |                                           |
| venue           | VARCHAR(200)  | NOT NULL                |                                           |
| category        | ENUM/VARCHAR  | NOT NULL                | e.g. concert, conference, sports, theatre |
| event_date_time | TIMESTAMPTZ   | NOT NULL                | Must be future when booking               |
| ticket_price    | NUMERIC(10,2) | NOT NULL, CHECK >= 0    | Price per ticket                          |
| total_seats     | INT           | NOT NULL, CHECK >= 0    | Capacity                                  |
| available_seats | INT           | NOT NULL, CHECK >= 0    | Mutable remaining seats                   |
| is_deleted      | BOOLEAN       | NOT NULL, default false | Soft delete to preserve history           |
| created_at      | TIMESTAMPTZ   | NOT NULL, default now() |                                           |
| updated_at      | TIMESTAMPTZ   | NOT NULL                |                                           |

**Indexes / constraints:**

- Unique: `event_code`
- Index: `event_date_time` (upcoming listing)
- Index: `category`
- Index: `venue`
- Index: `name` (for search; may use `ILIKE`-friendly pattern support later)
- Check: `available_seats <= total_seats`
- Check: `ticket_price >= 0`

**Notes:**

- `availableSeats` is modified only through transactional booking/cancellation flows.
- Soft delete recommended so existing bookings retain event reference.

### 3.3 `bookings`

| Column       | Type                          | Constraints                   | Notes                            |
| ------------ | ----------------------------- | ----------------------------- | -------------------------------- |
| id           | UUID                          | PK, default uuid              |                                  |
| user_id      | UUID                          | NOT NULL, FK -> users.id      | Owner                            |
| event_id     | UUID                          | NOT NULL, FK -> events.id     | Booked event                     |
| tickets      | INT                           | NOT NULL, CHECK >= 1          | Integer >= 1                     |
| total_price  | NUMERIC(10,2)                 | NOT NULL, CHECK >= 0          | tickets \* price at booking time |
| status       | ENUM(`CONFIRMED`,`CANCELLED`) | NOT NULL, default `CONFIRMED` |                                  |
| booked_at    | TIMESTAMPTZ                   | NOT NULL, default now()       | Booking timestamp                |
| cancelled_at | TIMESTAMPTZ                   | NULLABLE                      | Set when cancelled               |
| created_at   | TIMESTAMPTZ                   | NOT NULL, default now()       |                                  |
| updated_at   | TIMESTAMPTZ                   | NOT NULL                      |                                  |

**Indexes / constraints:**

- FK: `user_id` references `users(id)`
- FK: `event_id` references `events(id)`
- Index: `user_id` (for `/bookings/me`)
- Index: `event_id`
- Index: `status`
- Check: `tickets >= 1`

**Notes:**

- No unique constraint on (user,event) because a user may book multiple times (unless product decides otherwise); not required by spec.
- Cancellation rules enforced in service + transaction (owner only, before start, not twice).

## 4. Prisma Enum Plan

```prisma
enum Role {
  USER
  ADMIN
}

enum BookingStatus {
  CONFIRMED
  CANCELLED
}

enum AuthProvider {
  LOCAL
  GOOGLE
  LOCAL_GOOGLE
}
```

(Category can be an enum or a validated string; proposed as enum/string with Zod validation to allow the listed categories while remaining extensible. Final choice in Phase 2.)

## 5. Integrity & Concurrency Rules (DB-Level Support)

- **Unique event code**: `events.event_code` UNIQUE + app-level 409 mapping.
- **Unique email**: `users.email` UNIQUE.
- **No overselling**: atomic conditional seat decrement in a transaction:
  - update event seats only when `available_seats >= requested_tickets`.
  - create booking in same transaction.
- **Cancellation restore**: transactional status change + seat increment; guarded so only CONFIRMED bookings can be cancelled.
- **FK safety**: bookings cannot reference missing users/events.
- **No in-memory replacement**: all persistent state in PostgreSQL.

## 6. Migration & Seed Strategy

- Use `prisma migrate dev` for development migrations.
- Use `prisma migrate deploy` for production/CI.
- Seed script (`prisma/seed.ts`) will:
  - create initial ADMIN user (email/password from env, password hashed with bcrypt)
  - optionally create sample events for local development (non-production only / clearly marked)
- Seed must be idempotent (safe to run more than once).

## 7. Data Lifecycle Notes

- **Users**: retained; passwords hashed; OAuth users may have null password.
- **Events**: soft-deleted/archived to preserve booking references; upcoming listings filter out deleted/past as needed.
- **Bookings**: retained as history; cancellations update status/timestamps but do not delete records.

## 8. Out of Scope (for now)

- Payments/refunds
- Seat selection (only quantity)
- Multi-currency pricing
- Waitlists

These can be added later without breaking the core schema.
