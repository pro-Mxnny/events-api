const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const hasDatabase = Boolean(process.env.DATABASE_URL);
const app = hasDatabase ? require("../src/app.database") : null;
const { prisma } = hasDatabase ? require("../src/db/prisma") : { prisma: null };

test("PostgreSQL API creates a booking and enforces event capacity", {
  skip: !hasDatabase
}, async () => {
  const suffix = Date.now().toString();
  const createdEvent = await request(app)
    .post("/events")
    .send({
      title: "Database integration event " + suffix,
      summary: "A test event",
      category: "Testing",
      format: "In-person",
      startsAt: new Date(Date.now() + 86400000).toISOString(),
      endsAt: new Date(Date.now() + 90000000).toISOString(),
      venue: "Test venue",
      city: "Lagos",
      host: "La Plaza test",
      capacity: 1,
      price: 0
    });

  assert.equal(createdEvent.status, 201);
  const eventId = createdEvent.body.id;

  try {
    const firstBooking = await request(app)
      .post("/bookings")
      .send({
        eventId,
        attendeeName: "Test Attendee One",
        attendeeEmail: "one-" + suffix + "@example.test"
      });
    assert.equal(firstBooking.status, 201);
    assert.equal(firstBooking.body.status, "CONFIRMED");

    const fullBooking = await request(app)
      .post("/bookings")
      .send({
        eventId,
        attendeeName: "Test Attendee Two",
        attendeeEmail: "two-" + suffix + "@example.test"
      });
    assert.equal(fullBooking.status, 400);
    assert.deepEqual(fullBooking.body, { error: "Event is full" });

    const eventBookings = await request(app).get("/events/" + eventId + "/bookings");
    assert.equal(eventBookings.status, 200);
    assert.equal(eventBookings.body.length, 1);
    assert.equal(eventBookings.body[0].eventId, eventId);
  } finally {
    await prisma.event.delete({ where: { id: eventId } });
  }
});

test.after(async () => {
  if (prisma) await prisma.$disconnect();
});
