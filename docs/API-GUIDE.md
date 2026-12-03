# Understanding the La Plaza API

La Plaza has two applications that communicate over HTTP:

- **Frontend:** Next.js renders the pages visitors interact with.
- **Backend:** Express receives requests, runs application rules and returns JSON.
- **Database:** PostgreSQL stores events and bookings permanently when the API is configured with a database connection.

## The request journey

For example, when the discovery page loads events:

1. The browser loads the Next.js page.
2. The page calls `getEvents()` in `apps/web/lib/events.ts`.
3. That helper sends `GET http://localhost:4000/api/events`.
4. Express receives the request and matches it to `GET /api/events`.
5. The API reads the event records from PostgreSQL (or the in-memory adapter when no database is configured).
6. Express converts the records into the JSON shape expected by the frontend.
7. The browser receives the JSON response and React renders the event cards.

The important idea: the frontend does not directly query PostgreSQL. It talks to the API, and the API owns the database connection and business rules.

## Example: creating a booking

The event page sends a request like this:

```http
POST /api/bookings
Content-Type: application/json
```

```json
{
  "eventId": "future-builders-forum",
  "attendeeName": "Mina Bello",
  "attendeeEmail": "mina@example.com"
}
```

The Express route validates the details, checks that the event exists, checks the remaining capacity and prevents duplicate bookings for the same email and event.

A successful free booking returns HTTP `201 Created` and a JSON booking object. If the event has no remaining places, it returns HTTP `400 Bad Request`:

```json
{ "error": "Event is full" }
```

Paid bookings are marked as pending until a payment provider is integrated. A pending booking is not the same as a confirmed ticket.

## Main routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Check API and database health |
| GET | `/api/events` | List events; supports `category`, `format` and `q` filters |
| GET | `/api/events/:id` | Read one event |
| POST | `/api/events` | Create an event |
| PUT | `/api/events/:id` | Update an event |
| DELETE | `/api/events/:id` | Delete an event and related bookings |
| GET | `/api/events/:id/bookings` | List bookings for one event only |
| GET | `/api/bookings` | List bookings |
| GET | `/api/bookings/:id` | Read one booking |
| POST | `/api/bookings` | Create a booking |
| PUT | `/api/bookings/:id` | Update attendee details |
| DELETE | `/api/bookings/:id` | Cancel a booking |

The shorter assignment routes (for example `GET /events`) remain available as aliases.

## How PostgreSQL fits in

The API server checks whether `DATABASE_URL` is configured:

- If it is set in `apps/api/.env`, `server.js` loads `app.database.js`, which uses Prisma Client to query PostgreSQL.
- If it is not set, `server.js` loads `app.js`, which uses the in-memory arrays in `apps/api/src/data/store.js`. This keeps the original coursework API usable without a database, but data resets when the server restarts.

The PostgreSQL booking route uses a serializable transaction. Inside that transaction, it checks the event's active reservations and creates the booking only if capacity remains. This matters because two people might try to reserve the final place at almost exactly the same time.

The database also has a unique constraint on the combination of event ID and attendee email. That is a second layer of protection against duplicate reservations.

## Useful files to inspect

- `apps/api/src/server.js`: selects the API implementation and starts the HTTP server.
- `apps/api/src/app.js`: in-memory Express routes used by the original coursework tests.
- `apps/api/src/app.database.js`: PostgreSQL-backed Express routes.
- `apps/api/src/db/prisma.js`: shared Prisma Client instance.
- `apps/api/prisma/schema.prisma`: database models and relationships.
- `apps/api/prisma/migrations/`: versioned SQL changes to the database.
- `apps/api/prisma/seed.js`: inserts sample events and bookings.
- `apps/api/test/app.test.js`: in-memory API tests.
- `apps/api/test/database.test.js`: PostgreSQL integration test (runs when `DATABASE_URL` is set).
- `apps/web/lib/events.ts`: frontend HTTP requests.
- `apps/web/app/page.tsx`: event discovery screen.

For PostgreSQL setup commands, see [DATABASE-SETUP.md](DATABASE-SETUP.md).
