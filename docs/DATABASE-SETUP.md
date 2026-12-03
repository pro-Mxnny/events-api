# La Plaza database setup

La Plaza uses a dedicated Supabase-hosted PostgreSQL database, Prisma ORM and the Express API. The Supabase project is separate from all other application databases.

- **Supabase project:** La Plaza
- **Project ref:** `zojolclgaiwbpkvgnngr`
- **Region:** Europe West (Ireland)
- **PostgreSQL:** 17
- **Prisma schema:** `apps/api/prisma/schema.prisma`
- **Versioned SQL migrations:** `apps/api/prisma/migrations/`

## 1. Get the connection strings

Open the [La Plaza Supabase dashboard](https://supabase.com/dashboard/project/zojolclgaiwbpkvgnngr), choose **Connect**, and copy the PostgreSQL connection strings.

For the persistent Express API, use the **Session pooler** connection string (port 5432) as `DATABASE_URL`. It supports IPv4 networks and persistent backend connections.

For Prisma migrations, use the **Direct connection** as `DIRECT_URL` when your network supports IPv6. If your network is IPv4-only, use the Session pooler connection string for both variables. Do not use Transaction pooler mode for this persistent Express server.

Copy `apps/api/.env.example` to `apps/api/.env` and replace the placeholders. URL-encode special characters in the password. Keep this file private; never commit it or paste credentials into chat, GitHub, screenshots or issue trackers.

## 2. Install and generate Prisma

From the repository root:

```bash
npm install
npm run db:generate
```

Prisma Client is generated from the schema. The Express API uses this generated client to communicate with PostgreSQL. The API server automatically selects the PostgreSQL-backed routes when `DATABASE_URL` is set; without it, the in-memory adapter remains available for coursework and UI development.

## 3. Synchronize migration history

The initial schema was provisioned in the dedicated Supabase project using the versioned SQL migration. When setting up the local Prisma CLI against this already-provisioned database, mark that initial migration as applied rather than attempting to create the existing tables again:

```bash
cd apps/api
npx prisma migrate resolve --applied 20261202202711_initial_la_plaza_schema
cd ../..
```

Then deploy any later migrations normally:

```bash
npm run db:deploy
```

To create a new migration after editing `schema.prisma`, use:

```bash
npm run db:migrate
```

Never edit a migration that has already been applied to a shared or production database; create a new migration instead.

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

## Security notes

The application accesses PostgreSQL through the server-side Express API. Never expose the database connection strings, database password, or Supabase secret/service-role key in frontend code or any `NEXT_PUBLIC_*` variable.

Row Level Security (RLS) is enabled on all six public tables, with least-privilege grants and policies in the versioned migrations. Public visitors can read published events and their ticket types. Authenticated users can read their own application profile and theme preference; organisers can manage their own events and ticket types; attendee booking details and QR tickets are restricted to the attendee and the relevant event organiser/admin.

The RLS policies map Supabase Auth identities through `public."User"."authProviderId"`. The trusted Express API uses its server-side PostgreSQL connection for booking creation and ticket issuance. Direct browser-side booking/ticket mutations are intentionally not granted until the API's verified-auth flow is integrated with Supabase Auth. Never expose database connection strings or a Supabase secret/service-role key in frontend code.

## Current implementation boundary

The PostgreSQL-backed API is implemented in `apps/api/src/app.database.js`. Once `apps/api/.env` contains a valid `DATABASE_URL`, the server selects this implementation automatically. Without the variable, it deliberately runs the original in-memory adapter so the assignment exercises and UI can still be used without a database.

## Data model

- **User:** attendee, organiser or admin identity. `authProviderId` is reserved for the identity provider integration; passwords are not stored in this database.
- **Event:** event details, schedule, location/format, capacity, publication status and organiser relationship.
- **TicketType:** named ticket tiers, prices, quantities and optional sales windows.
- **Booking:** attendee reservation, quantity, amount, booking status and payment status.
- **Ticket:** unique QR token and check-in timestamp, linked one-to-one to a booking.
- **ThemePreference:** per-user appearance choice, so preferences can sync across devices after authentication is connected.

Booking capacity is checked inside a serializable database transaction, and the unique constraint on `(eventId, attendeeEmail)` prevents duplicate bookings for the same attendee and event. Free bookings receive a ticket record; paid bookings remain pending until payment processing is integrated. PostgreSQL integration tests run when `DATABASE_URL` is present.
