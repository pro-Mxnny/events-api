const express = require("express");
const cors = require("cors");
const { events, bookings, randomUUID } = require("./data/store");

const app = express();

const allowedOrigins = new Set(
  (process.env.WEB_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true
}));
app.use(express.json());

// Keep the assignment's short routes available while documenting /api as the base path.
app.use((req, res, next) => {
  if (req.path === "/" || req.path.startsWith("/api/")) return next();
  req.url = "/api" + req.url;
  next();
});

function findEvent(eventId) {
  return events.find((event) => event.id === eventId);
}

function bookingsForEvent(eventId) {
  return bookings.filter((booking) => booking.eventId === eventId);
}

function withAttendeeCount(event) {
  return { ...event, attendeeCount: bookingsForEvent(event.id).length };
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Events API",
    documentation: "/api/health",
    endpoints: ["/events", "/bookings", "/api/events", "/api/bookings"]
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "events-api", timestamp: new Date().toISOString() });
});

app.get("/api/events", (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : "";
  const format = typeof req.query.format === "string" ? req.query.format : "";
  const search = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  let result = events.map(withAttendeeCount);

  if (category && category !== "All") result = result.filter((event) => event.category.toLowerCase() === category.toLowerCase());
  if (format && format !== "All") result = result.filter((event) => event.format.toLowerCase() === format.toLowerCase());
  if (search) {
    result = result.filter((event) => [event.title, event.summary, event.category, event.city, event.host, ...event.tags].join(" ").toLowerCase().includes(search));
  }

  result.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  res.json(result);
});

app.get("/api/events/:id", (req, res) => {
  const event = findEvent(req.params.id);
  if (!event) return res.status(404).json({ error: "Event not found" });
  return res.json(withAttendeeCount(event));
});

app.post("/api/events", (req, res) => {
  const body = req.body || {};
  const requiredFields = ["title", "summary", "category", "format", "startsAt", "venue", "city", "host"];
  const missingField = requiredFields.find((field) => !isNonEmptyString(body[field]));
  if (missingField) return res.status(400).json({ error: "Missing or invalid field: " + missingField });
  if (!["In-person", "Virtual", "Hybrid"].includes(body.format)) return res.status(400).json({ error: "Format must be In-person, Virtual or Hybrid" });
  if (Number.isNaN(Date.parse(body.startsAt))) return res.status(400).json({ error: "startsAt must be a valid date" });

  const capacity = Number(body.capacity);
  const price = Number(body.price ?? 0);
  if (!Number.isInteger(capacity) || capacity < 1) return res.status(400).json({ error: "capacity must be a positive whole number" });
  if (!Number.isFinite(price) || price < 0) return res.status(400).json({ error: "price must be zero or greater" });

  const event = {
    id: randomUUID(),
    title: body.title.trim(),
    summary: body.summary.trim(),
    description: isNonEmptyString(body.description) ? body.description.trim() : body.summary.trim(),
    category: body.category.trim(),
    format: body.format,
    startsAt: body.startsAt,
    endsAt: body.endsAt || body.startsAt,
    venue: body.venue.trim(),
    city: body.city.trim(),
    country: isNonEmptyString(body.country) ? body.country.trim() : "Nigeria",
    coverImage: body.coverImage || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85",
    host: body.host.trim(),
    price,
    currency: body.currency || "NGN",
    capacity,
    tags: Array.isArray(body.tags) ? body.tags.filter((tag) => typeof tag === "string") : [],
    featured: Boolean(body.featured)
  };
  events.push(event);
  return res.status(201).json(withAttendeeCount(event));
});

app.put("/api/events/:id", (req, res) => {
  const event = findEvent(req.params.id);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const body = req.body || {};
  const nextCapacity = body.capacity === undefined ? event.capacity : Number(body.capacity);
  const nextPrice = body.price === undefined ? event.price : Number(body.price);
  if (!Number.isInteger(nextCapacity) || nextCapacity < bookingsForEvent(event.id).length) {
    return res.status(400).json({ error: "capacity cannot be lower than the number of existing bookings" });
  }
  if (!Number.isFinite(nextPrice) || nextPrice < 0) return res.status(400).json({ error: "price must be zero or greater" });
  if (body.format !== undefined && !["In-person", "Virtual", "Hybrid"].includes(body.format)) {
    return res.status(400).json({ error: "Format must be In-person, Virtual or Hybrid" });
  }

  const allowedFields = ["title", "summary", "description", "category", "format", "startsAt", "endsAt", "venue", "city", "country", "coverImage", "host", "currency", "tags", "featured"];
  for (const field of allowedFields) {
    if (body[field] !== undefined) event[field] = body[field];
  }
  event.capacity = nextCapacity;
  event.price = nextPrice;
  return res.json(withAttendeeCount(event));
});

app.delete("/api/events/:id", (req, res) => {
  const index = events.findIndex((event) => event.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Event not found" });
  events.splice(index, 1);
  for (let i = bookings.length - 1; i >= 0; i -= 1) {
    if (bookings[i].eventId === req.params.id) bookings.splice(i, 1);
  }
  return res.status(204).send();
});

app.get("/api/events/:id/bookings", (req, res) => {
  const event = findEvent(req.params.id);
  if (!event) return res.status(404).json({ error: "Event not found" });
  return res.json(bookingsForEvent(req.params.id));
});

app.get("/api/bookings", (req, res) => res.json(bookings));

app.get("/api/bookings/:id", (req, res) => {
  const booking = bookings.find((item) => item.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  return res.json(booking);
});

app.post("/api/bookings", (req, res) => {
  const body = req.body || {};
  if (!isNonEmptyString(body.eventId) || !isNonEmptyString(body.attendeeName) || !isNonEmptyString(body.attendeeEmail)) {
    return res.status(400).json({ error: "eventId, attendeeName and attendeeEmail are required" });
  }
  const event = findEvent(body.eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const currentBookings = bookingsForEvent(event.id);
  if (currentBookings.length >= event.capacity) return res.status(400).json({ error: "Event is full" });

  const email = body.attendeeEmail.trim().toLowerCase();
  if (currentBookings.some((booking) => booking.attendeeEmail.toLowerCase() === email)) {
    return res.status(409).json({ error: "This email already has a booking for the event" });
  }

  const booking = {
    id: randomUUID(),
    eventId: event.id,
    attendeeName: body.attendeeName.trim(),
    attendeeEmail: email,
    amount: event.price,
    currency: event.currency,
    status: event.price > 0 ? "PENDING" : "CONFIRMED",
    paymentStatus: event.price > 0 ? "PENDING" : "NOT_REQUIRED",
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  return res.status(201).json(booking);
});

app.put("/api/bookings/:id", (req, res) => {
  const booking = bookings.find((item) => item.id === req.params.id);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  if (req.body.attendeeName !== undefined) {
    if (!isNonEmptyString(req.body.attendeeName)) return res.status(400).json({ error: "attendeeName cannot be empty" });
    booking.attendeeName = req.body.attendeeName.trim();
  }
  if (req.body.attendeeEmail !== undefined) {
    if (!isNonEmptyString(req.body.attendeeEmail)) return res.status(400).json({ error: "attendeeEmail cannot be empty" });
    booking.attendeeEmail = req.body.attendeeEmail.trim().toLowerCase();
  }
  return res.json(booking);
});

app.delete("/api/bookings/:id", (req, res) => {
  const index = bookings.findIndex((item) => item.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Booking not found" });
  bookings.splice(index, 1);
  return res.status(204).send();
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Request body must contain valid JSON" });
  }
  console.error(err);
  return res.status(500).json({ error: "Something went wrong on the server" });
});

module.exports = app;
