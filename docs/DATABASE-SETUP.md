# La Plaza database setup

La Plaza uses PostgreSQL for durable application data and Prisma ORM in the Express API. The schema is in `apps/api/prisma/schema.prisma`; versioned SQL migrations live beside it.

## 1. Create a PostgreSQL database

Create a database named `la_plaza` in your local PostgreSQL server, or create a managed PostgreSQL database with your provider. Keep the connection string private.

Copy `apps/api/.env.example` to `apps/api/.env` and replace the placeholder password:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/la_plaza?schema=public"
WEB_ORIGINS="http://localhost:3000"
```

Do not commit `.env` or paste database passwords into GitHub issues, chat messages or screenshots.

## 2. Install and generate Prisma

From the repository root:

```bash
npm install
npm run db:generate
```

Prisma Client is generated from the schema. The Express API will use this generated client to communicate with PostgreSQL.

## 3. Create the tables

For local development, apply the versioned migration:

```bash
npm run db:deploy
```

To create a new migration after editing `schema.prisma`, use:

```bash
npm run db:migrate
```

Give the migration a meaningful name when Prisma prompts for it. Never edit a migration that has already been applied to a shared or production database; create a new migration instead.

## 4. Add the sample events

```bash
npm run db:seed
```

The seed is safe to re-run: sample events and bookings are upserted instead of duplicated. It also issues a demo ticket for each seeded booking.

## 5. Inspect the database

```bash
npm run db:studio
```

Prisma Studio opens a browser interface for inspecting records. Stop it with Ctrl+C.

## Current implementation boundary

This milestone establishes the relational schema, migration, generated-client setup and repeatable seed process. The existing Express routes still use the in-memory store until the database connection is configured and the route migration is completed and tested. Do not treat the app as persistent until that route migration is finished.

## Data model

- **User:** attendee, organiser or admin identity. `authProviderId` is reserved for the identity provider integration; passwords are not stored in this database.
- **Event:** event details, schedule, location/format, capacity, publication status and organiser relationship.
- **TicketType:** named ticket tiers, prices, quantities and optional sales windows.
- **Booking:** attendee reservation, quantity, amount, booking status and payment status.
- **Ticket:** unique QR token and check-in timestamp, linked one-to-one to a booking.
- **ThemePreference:** per-user appearance choice, so preferences can sync across devices after authentication is connected.

Capacity checks must be performed inside a database transaction when bookings are moved to PostgreSQL. The database's unique constraint on `(eventId, attendeeEmail)` prevents duplicate bookings for the same attendee and event.
