const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");
const { events, bookings, resetStore } = require("../src/data/store");

test.beforeEach(() => resetStore());

test("GET /api/health confirms the API is running", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("GET /events can filter by category", async () => {
  const response = await request(app).get("/events?category=Technology");
  assert.equal(response.status, 200);
  assert.ok(response.body.length > 0);
  assert.ok(response.body.every((event) => event.category === "Technology"));
});

test("GET /events/:id/bookings returns only bookings for that event", async () => {
  const response = await request(app).get("/events/creative-summit-2026/bookings");
  assert.equal(response.status, 200);
  assert.ok(response.body.length > 0);
  assert.ok(response.body.every((booking) => booking.eventId === "creative-summit-2026"));
});

test("POST /bookings rejects a booking when the event is full", async () => {
  const event = events[0];
  event.capacity = bookings.filter((booking) => booking.eventId === event.id).length;
  const response = await request(app)
    .post("/bookings")
    .send({ eventId: event.id, attendeeName: "New Attendee", attendeeEmail: "new@example.com" });
  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { error: "Event is full" });
});

test("POST /bookings creates a booking for an available event", async () => {
  const response = await request(app)
    .post("/bookings")
    .send({ eventId: "future-builders-forum", attendeeName: "Mina Bello", attendeeEmail: "mina@example.com" });
  assert.equal(response.status, 201);
  assert.equal(response.body.eventId, "future-builders-forum");
});

test("POST /events validates required fields", async () => {
  const response = await request(app).post("/events").send({ title: "Incomplete event" });
  assert.equal(response.status, 400);
  assert.match(response.body.error, /Missing or invalid field/);
});


test("PUT /events/:id updates an event without changing its identity", async () => {
  const response = await request(app)
    .put("/events/future-builders-forum")
    .send({ title: "Future Builders Forum — Updated", capacity: 650 });
  assert.equal(response.status, 200);
  assert.equal(response.body.id, "future-builders-forum");
  assert.equal(response.body.title, "Future Builders Forum — Updated");
  assert.equal(response.body.capacity, 650);
});

test("PUT /events/:id rejects capacity below existing bookings", async () => {
  const response = await request(app)
    .put("/events/creative-summit-2026")
    .send({ capacity: 1 });
  assert.equal(response.status, 400);
  assert.match(response.body.error, /capacity cannot be lower/);
});

test("DELETE /events/:id removes the event and its bookings", async () => {
  const response = await request(app).delete("/events/creative-summit-2026");
  assert.equal(response.status, 204);
  assert.equal(events.some((event) => event.id === "creative-summit-2026"), false);
  assert.equal(bookings.some((booking) => booking.eventId === "creative-summit-2026"), false);
});
