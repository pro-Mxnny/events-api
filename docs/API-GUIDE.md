# Understanding the Events API

This project keeps the frontend and backend separate so you can see how an API connects two applications.

## The request journey

1. A visitor opens the Next.js website in a browser.
2. The page sends an HTTP request to the Express API (for example, \`GET http://localhost:4000/api/events\`).
3. Express receives the request and matches the HTTP method and URL to a route.
4. Middleware runs first. In this project, \`express.json()\` reads JSON request bodies and CORS allows the local frontend to call the API.
5. The route reads or changes the in-memory data store.
6. Express sends a JSON response with an HTTP status code.
7. The frontend reads the response and renders the result.

## Main routes

| Method | Route | Purpose |
|---|---|---|
| GET | \`/api/health\` | Check the API |
| GET | \`/api/events\` | List events; supports \`category\`, \`format\` and \`q\` filters |
| GET | \`/api/events/:id\` | Read one event |
| POST | \`/api/events\` | Create an event |
| PUT | \`/api/events/:id\` | Update an event |
| DELETE | \`/api/events/:id\` | Delete an event and its bookings |
| GET | \`/api/events/:id/bookings\` | List bookings for one event only |
| GET | \`/api/bookings\` | List bookings |
| GET | \`/api/bookings/:id\` | Read one booking |
| POST | \`/api/bookings\` | Create a booking |
| PUT | \`/api/bookings/:id\` | Update attendee details |
| DELETE | \`/api/bookings/:id\` | Cancel a booking |

## Capacity rule

Before a booking is created, the API counts existing bookings for the requested event. If that count is equal to or greater than the event capacity, the API responds with:

\`\`\`json
{
  "error": "Event is full"
}
\`\`\`

The HTTP status is \`400 Bad Request\`, matching the assignment requirement.

## Why the data resets

The first release uses arrays in \`apps/api/src/data/store.js\`. They make it easier to learn routes and HTTP requests before adding database complexity. The data is reset when the API process restarts. The next persistence milestone replaces this store with PostgreSQL without changing what the frontend needs to request.

## Useful files to inspect

- \`apps/api/src/server.js\`: starts the HTTP server.
- \`apps/api/src/app.js\`: middleware and API routes.
- \`apps/api/src/data/store.js\`: temporary data.
- \`apps/api/test/app.test.js\`: tests the API behaviour.
- \`apps/web/lib/events.ts\`: frontend HTTP requests.
- \`apps/web/app/page.tsx\`: event discovery screen.
