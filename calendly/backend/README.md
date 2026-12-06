# Calendly Backend

A scheduling backend inspired by Calendly. Hosts set their availability, the system generates bookable time slots, and invitees book them. Emails and Google Calendar events run in the background with Temporal.

## Architecture

![Architecture](docs/architecture.png)

- **Express API** handles requests in layers: routers, controllers, services, repositories.
- **PostgreSQL** (Prisma) stores users, event types, availability, slots, and bookings.
- **Redis** stores the Google OAuth `state` during login.
- **Temporal** runs background work so slow or flaky calls never break a booking.

## How a booking works

![Booking flow](docs/booking-flow.png)

1. The invitee fetches open slots for an event type.
2. The API checks the slot is free and in the future.
3. The slot is marked booked and the booking is saved in **one transaction**, so two people cannot take the same slot.
4. Temporal workflows then send the confirmation email, create the Google Calendar event, and refresh the host's slots.

Slots are pre-generated from availability rules, exceptions, event durations, buffers, and existing bookings for the next `SLOT_GENERATION_DAYS` days.

## Tech stack

Node.js, TypeScript, Express 5, Prisma 7, PostgreSQL, Temporal, Redis, Nodemailer, Google Calendar API, Luxon, Zod, pnpm.

## Getting started

**Prerequisites:** Node.js, pnpm, Docker.

```bash
# 1. Install dependencies
pnpm install

# 2. Start Postgres, Temporal, Redis, MailHog
docker compose up -d

# 3. Create .env (see below), then set up the database
pnpm prisma migrate deploy
pnpm prisma generate

# 4. Run the API and the worker (two terminals)
pnpm dev
pnpm dev:worker
```

Check it works: `GET http://localhost:3000/health`

### Environment variables

```env
PORT=3000
DATABASE_URL=postgresql://temporal:temporal@localhost:5432/postgres
SLOT_GENERATION_DAYS=30

TEMPORAL_ADDRESS=localhost:7233
TEMPORAL_NAMESPACE=default
TEMPORAL_TASK_QUEUE=default-queue
TEMPORAL_ENABLED=true

SMTP_HOST=localhost
SMTP_PORT=1025
EMAIL_FROM=you@example.com

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
REDIRECT_URL=http://localhost:3000/api/v1/callback
```

### Local tools

| Tool | URL |
| --- | --- |
| Temporal UI | http://localhost:8080 |
| MailHog (sent emails) | http://localhost:8025 |

## API

Base URL: `/api/v1`

Routes marked 🔒 need an `x-user-id` header with a numeric user id (a temporary stand-in for real auth).

### Users

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/user` | List users |
| POST | `/user` | Create user |
| GET | `/user/:id` | Get user |
| PUT | `/user/:id` | Update user |
| DELETE | `/user/:id` | Delete user |

### Event types 🔒

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/eventType` | List my event types |
| POST | `/eventType` | Create event type |
| GET | `/eventType/:eventId` | Get event type |
| PUT | `/eventType/:eventId` | Update event type |
| DELETE | `/eventType/:eventId` | Delete event type |
| GET | `/eventType/host/:hostId` | List a host's active event types |

### Availability rules 🔒

Recurring weekly hours, for example Mondays 09:00 to 17:00.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/rule` | List rules |
| POST | `/rule` | Create rule |
| GET | `/rule/:id` | Get rule |
| PUT | `/rule/:id` | Update rule |
| DELETE | `/rule/:id` | Delete rule |

### Availability exceptions 🔒

One-off changes for a date: `full` (day off), `partial`, or `available`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/exception` | List exceptions |
| GET | `/exception/date` | Get exceptions for a date |
| POST | `/exception` | Create exception |
| GET | `/exception/:id` | Get exception |
| PUT | `/exception/:id` | Update exception |
| DELETE | `/exception/:id` | Delete exception |

### Slots 🔒

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/slots/:host_id/:eventTypeId?startAt=&endAt=` | List slots for an event type |

### Bookings 🔒

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/bookings` | Book a slot |
| GET | `/bookings?startDate=&endDate=&status=` | List the host's bookings |
| DELETE | `/bookings/:booking_id` | Cancel a booking |

Example request body for `POST /bookings`:

```json
{
  "slot_id": "slot-id-here",
  "inviteeEmail": "guest@example.com",
  "inviteeName": "Guest Name",
  "inviteeNotes": "Optional"
}
```

### Google Calendar

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/callback/oauthurl` 🔒 | Get the Google consent URL |
| GET | `/callback` | OAuth redirect handler |

### Health

`GET /health` returns `{ "status": "ok" }`.

## Project structure

```
backend/
├── docs/                # architecture images
├── prisma/              # schema and migrations
├── src/
│   ├── routers/         # routes
│   ├── controllers/     # request handling
│   ├── services/        # business logic
│   ├── repository/      # database queries
│   ├── dtos/            # Zod validation
│   ├── temporal/        # workflows, activities, worker
│   ├── mailer/          # email templates
│   ├── middlewares/
│   └── config/
├── docker-compose.yml
└── calendly.postman_collection.json
```

Import `calendly.postman_collection.json` into Postman to try the endpoints.

## Known limitations

- Auth is only the `x-user-id` header, and passwords are not hashed yet.
- Redis and Temporal must be running, even for basic use.
- No automated tests yet.
