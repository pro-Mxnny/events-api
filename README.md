# La Plaza — Event discovery and management

**Every gathering, an experience.**

La Plaza is a contemporary event discovery and management platform for in-person, virtual and hybrid gatherings.

A hybrid event platform for discovering and organising in-person, virtual and hybrid experiences. The first release includes an event discovery interface, event details, demo bookings, a small organiser workspace, an Express API and five coordinated visual themes.

## Run it locally

**Requirements:** Node.js 20.9 or newer and npm.

From the repository root:

```bash
npm install
npm run dev
```

Open the website at **http://localhost:3000**. The Express API runs at **http://localhost:4000**.

Run the API tests:

```bash
npm test
```

Build the frontend:

```bash
npm run build --workspace=@events/web
```

No environment file is required for local development. To use a different API URL, create an .env.local file in apps/web using apps/web/.env.example as a guide. When the Express API is deployed, set `WEB_ORIGINS` to a comma-separated list of the exact frontend origins allowed to call it.

## What's included

- **Discover:** event search, category, format and date filters, plus price/date sorting.
- **Saved events:** bookmark experiences to a personal shortlist stored in the current browser.
- **Event details:** event information, remaining-capacity display and a working demo booking form.
- **Organise:** create, edit and delete events, plus basic attendance and capacity summaries.
- **Settings:** an actual Settings screen with five selectable themes. Canvas is the default.
- **Express API:** event CRUD, booking CRUD, capacity validation and event-specific booking lookup.
- **Learning tools:** API guide, automated tests and a Postman collection.

## Themes

| Theme | Visual direction |
|---|---|
| Canvas | Light neutral surfaces with considered violet accents |
| Pulse | Warm ivory, charcoal and coral-orange |
| Social | Blush, plum, berry and pink |
| Gather | Cool whites, navy, teal and blue |
| Afterhours | Cinematic dark surfaces with soft pink accents |

Theme and saved-event preferences are currently stored in local storage on the current device. Account-based cross-device sync will be added with authentication. Each palette changes the app-wide surface, text, border and accent tokens. Event organisers will later be able to brand individual event pages independently of an attendee's platform theme.

## Project structure

```text
apps/
  api/
    src/
      app.js              In-memory Express routes for coursework tests
      app.database.js     PostgreSQL-backed Express routes
      server.js           Selects the configured storage adapter
      db/prisma.js        Shared Prisma client
      data/store.js       In-memory sample data and test fixtures
    test/app.test.js      API behaviour tests
  web/
    app/                  Next.js pages and global theme styles
    components/           App shell, sidebar, event cards and theme provider
    lib/                  API request helpers and TypeScript models
docs/
  API-GUIDE.md
postman/
  Events-Platform.postman_collection.json
```

## API routes

The canonical API prefix is /api. Short aliases without the prefix are also available for the original assignment routes.

| Method | Route | Purpose |
|---|---|---|
| GET | /api/health | API health check |
| GET | /events | List and filter events |
| GET | /events/:id | Read one event |
| POST | /events | Create an event |
| PUT | /events/:id | Update an event |
| DELETE | /events/:id | Delete an event |
| GET | /events/:id/bookings | Return bookings for that event only |
| GET | /bookings | List bookings |
| GET | /bookings/:id | Read one booking |
| POST | /bookings | Create a booking |
| PUT | /bookings/:id | Update attendee details |
| DELETE | /bookings/:id | Cancel a booking |

### Assignment capacity behaviour

When the number of bookings for an event is equal to or greater than its capacity, POST /bookings returns HTTP 400 with:

```json
{ "error": "Event is full" }
```

## Important development notes

- The API uses Express 5. If `apps/api/.env` contains `DATABASE_URL`, the server uses PostgreSQL through Prisma. Without it, the server falls back to the in-memory adapter for coursework and UI development; those changes reset on restart.
- PostgreSQL integration tests run when `DATABASE_URL` is present; otherwise they are skipped while the in-memory API tests still run.
- The PostgreSQL schema, migration, seed script and database-backed CRUD routes are included. Set up the database and run the migration before expecting durable storage.
- Booking is currently a demo flow. Database records and QR tokens are created for free bookings, but payment processing, email delivery, attendee-facing ticket display and check-in scanning are not integrated yet.
- The organiser workspace is not protected by login yet. Authentication and role-based permissions belong in the security milestone.
- The sample events and attendee information are fictional demo data.
- The La Plaza brand direction is established for this build. Domain and trademark availability must be checked before public launch.

## Database setup

See [docs/DATABASE-SETUP.md](docs/DATABASE-SETUP.md) for PostgreSQL, Prisma migrations, sample data and local environment setup. The database-backed API is selected automatically when `DATABASE_URL` is configured.

## Learn the API

Start with docs/API-GUIDE.md, then open apps/api/src/app.js and trace one request from the frontend helper in apps/web/lib/events.ts to the matching Express route and response.
