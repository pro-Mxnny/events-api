const express = require("express");
const cors = require("cors");
const { prisma } = require("./db/prisma");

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

app.use((req, res, next) => {
  if (req.path === "/" || req.path.startsWith("/api/")) return next();
  req.url = "/api" + req.url;
  next();
});

const formatToDb = {
  "In-person": "IN_PERSON",
  Virtual: "VIRTUAL",
  Hybrid: "HYBRID"
};
const formatFromDb = {
  IN_PERSON: "In-person",
  VIRTUAL: "Virtual",
  HYBRID: "Hybrid"
};

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validDate(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function mapEvent(event) {
  return {
    id: event.id,
    title: event.title,
    summary: event.summary,
    description: event.description,
    category: event.category,
    format: formatFromDb[event.format],
    status: event.status,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt.toISOString(),
    venue: event.venue,
    city: event.city,
    country: event.country,
    coverImage: event.coverImage,
    host: event.host,
    price: event.price,
    currency: event.currency,
    capacity: event.capacity,
    attendeeCount: event._count?.bookings ?? 0,
    tags: event.tags,
    featured: event.featured
  };
}

function mapBooking(booking) {
  return {
    id: booking.id,
    eventId: booking.eventId,
    attendeeName: booking.attendeeName,
    attendeeEmail: booking.attendeeEmail,
    quantity: booking.quantity,
    amount: booking.amount,
    currency: booking.currency,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    createdAt: booking.createdAt.toISOString()
  };
}

async function eventWithCount(id) {
  return prisma.event.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } }
  });
}

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the La Plaza Events API",
    documentation: "/api/health",
    endpoints: ["/events", "/bookings", "/api/events", "/api/bookings"],
    storage: "postgresql"
  });
});

app.get("/api/health", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", service: "events-api", storage: "postgresql", timestamp: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
});

app.get("/api/events", async (req, res, next) => {
  try {
    const where = {};
    if (typeof req.query.category === "string" && req.query.category !== "All") {
      where.category = { equals: req.query.category, mode: "insensitive" };
    }
    if (typeof req.query.format === "string" && req.query.format !== "All") {
      where.format = formatToDb[req.query.format] || undefined;
    }
    if (typeof req.query.q === "string" && req.query.q.trim()) {
      const q = req.query.q.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { host: { contains: q, mode: "insensitive" } }
      ];
    }
    const events = await prisma.event.findMany({
      where,
      include: { _count: { select: { bookings: true } } },
      orderBy: { startsAt: "asc" }
    });
    res.json(events.map(mapEvent));
  } catch (error) {
    next(error);
  }
});

app.get("/api/events/:id", async (req, res, next) => {
  try {
    const event = await eventWithCount(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    return res.json(mapEvent(event));
  } catch (error) {
    next(error);
  }
});

app.post("/api/events", async (req, res, next) => {
  try {
    const body = req.body || {};
    const required = ["title", "summary", "category", "format", "startsAt", "venue", "city", "host"];
    const missing = required.find((field) => !isNonEmptyString(body[field]));
    if (missing) return res.status(400).json({ error: "Missing or invalid field: " + missing });
    if (!formatToDb[body.format]) return res.status(400).json({ error: "Format must be In-person, Virtual or Hybrid" });
    if (!validDate(body.startsAt)) return res.status(400).json({ error: "startsAt must be a valid date" });
    if (body.endsAt !== undefined && !validDate(body.endsAt)) return res.status(400).json({ error: "endsAt must be a valid date" });

    const capacity = Number(body.capacity);
    const price = Number(body.price ?? 0);
    if (!Number.isInteger(capacity) || capacity < 1) return res.status(400).json({ error: "capacity must be a positive whole number" });
    if (!Number.isInteger(price) || price < 0) return res.status(400).json({ error: "price must be a non-negative whole number" });

    const event = await prisma.event.create({
      data: {
        title: body.title.trim(),
        summary: body.summary.trim(),
        description: isNonEmptyString(body.description) ? body.description.trim() : body.summary.trim(),
        category: body.category.trim(),
        format: formatToDb[body.format],
        status: "PUBLISHED",
        startsAt: new Date(body.startsAt),
        endsAt: new Date(body.endsAt || new Date(Date.parse(body.startsAt) + 2 * 60 * 60 * 1000).toISOString()),
        venue: body.venue.trim(),
        city: body.city.trim(),
        country: isNonEmptyString(body.country) ? body.country.trim() : "Nigeria",
        coverImage: isNonEmptyString(body.coverImage) ? body.coverImage : "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85",
        host: body.host.trim(),
        price,
        currency: isNonEmptyString(body.currency) ? body.currency : "NGN",
        capacity,
        tags: Array.isArray(body.tags) ? body.tags.filter((tag) => typeof tag === "string") : [],
        featured: Boolean(body.featured)
      },
      include: { _count: { select: { bookings: true } } }
    });
    return res.status(201).json(mapEvent(event));
  } catch (error) {
    next(error);
  }
});

app.put("/api/events/:id", async (req, res, next) => {
  try {
    const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Event not found" });
    const body = req.body || {};
    const nextCapacity = body.capacity === undefined ? existing.capacity : Number(body.capacity);
    const nextPrice = body.price === undefined ? existing.price : Number(body.price);
    const bookingCount = await prisma.booking.count({
      where: { eventId: existing.id, status: { in: ["PENDING", "CONFIRMED"] } }
    });
    if (!Number.isInteger(nextCapacity) || nextCapacity < bookingCount) {
      return res.status(400).json({ error: "capacity cannot be lower than the number of existing bookings" });
    }
    if (!Number.isInteger(nextPrice) || nextPrice < 0) return res.status(400).json({ error: "price must be zero or greater" });
    if (body.format !== undefined && !formatToDb[body.format]) return res.status(400).json({ error: "Format must be In-person, Virtual or Hybrid" });
    if (body.startsAt !== undefined && !validDate(body.startsAt)) return res.status(400).json({ error: "startsAt must be a valid date" });
    if (body.endsAt !== undefined && !validDate(body.endsAt)) return res.status(400).json({ error: "endsAt must be a valid date" });

    const allowed = ["title", "summary", "description", "category", "venue", "city", "country", "coverImage", "host", "currency", "tags", "featured"];
    const data = {};
    for (const field of allowed) if (body[field] !== undefined) data[field] = body[field];
    if (body.format !== undefined) data.format = formatToDb[body.format];
    if (body.startsAt !== undefined) data.startsAt = new Date(body.startsAt);
    if (body.endsAt !== undefined) data.endsAt = new Date(body.endsAt);
    data.capacity = nextCapacity;
    data.price = nextPrice;

    const event = await prisma.event.update({
      where: { id: existing.id },
      data,
      include: { _count: { select: { bookings: true } } }
    });
    return res.json(mapEvent(event));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/events/:id", async (req, res, next) => {
  try {
    const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Event not found" });
    await prisma.event.delete({ where: { id: existing.id } });
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.get("/api/events/:id/bookings", async (req, res, next) => {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.id } });
    if (!event) return res.status(404).json({ error: "Event not found" });
    const bookings = await prisma.booking.findMany({
      where: { eventId: event.id },
      orderBy: { createdAt: "desc" }
    });
    return res.json(bookings.map(mapBooking));
  } catch (error) {
    next(error);
  }
});

app.get("/api/bookings", async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({ orderBy: { createdAt: "desc" } });
    res.json(bookings.map(mapBooking));
  } catch (error) {
    next(error);
  }
});

app.get("/api/bookings/:id", async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    return res.json(mapBooking(booking));
  } catch (error) {
    next(error);
  }
});

app.post("/api/bookings", async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!isNonEmptyString(body.eventId) || !isNonEmptyString(body.attendeeName) || !isNonEmptyString(body.attendeeEmail)) {
      return res.status(400).json({ error: "eventId, attendeeName and attendeeEmail are required" });
    }
    const email = body.attendeeEmail.trim().toLowerCase();
    const quantity = Number(body.quantity ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ error: "quantity must be a positive whole number" });

    const result = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: body.eventId } });
      if (!event) return { error: "Event not found", status: 404 };

      const existing = await tx.booking.findUnique({
        where: { eventId_attendeeEmail: { eventId: event.id, attendeeEmail: email } }
      });
      if (existing) return { error: "This email already has a booking for the event", status: 409 };

      const activeBookings = await tx.booking.aggregate({
        where: { eventId: event.id, status: { in: ["PENDING", "CONFIRMED"] } },
        _sum: { quantity: true }
      });
      const reserved = activeBookings._sum.quantity || 0;
      if (reserved + quantity > event.capacity) return { error: "Event is full", status: 400 };

      const isFree = event.price === 0;
      const booking = await tx.booking.create({
        data: {
          eventId: event.id,
          attendeeName: body.attendeeName.trim(),
          attendeeEmail: email,
          quantity,
          amount: event.price * quantity,
          currency: event.currency,
          status: isFree ? "CONFIRMED" : "PENDING",
          paymentStatus: isFree ? "NOT_REQUIRED" : "PENDING"
        }
      });

      if (isFree) {
        await tx.ticket.create({ data: { bookingId: booking.id } });
      }
      return { booking };
    }, { isolationLevel: "Serializable" });

    if (result.error) return res.status(result.status).json({ error: result.error });
    return res.status(201).json(mapBooking(result.booking));
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ error: "This email already has a booking for the event" });
    if (error.code === "P2034") return res.status(409).json({ error: "This event is receiving bookings. Please try again." });
    next(error);
  }
});

app.put("/api/bookings/:id", async (req, res, next) => {
  try {
    const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Booking not found" });
    const data = {};
    if (req.body.attendeeName !== undefined) {
      if (!isNonEmptyString(req.body.attendeeName)) return res.status(400).json({ error: "attendeeName cannot be empty" });
      data.attendeeName = req.body.attendeeName.trim();
    }
    if (req.body.attendeeEmail !== undefined) {
      if (!isNonEmptyString(req.body.attendeeEmail)) return res.status(400).json({ error: "attendeeEmail cannot be empty" });
      data.attendeeEmail = req.body.attendeeEmail.trim().toLowerCase();
    }
    const booking = await prisma.booking.update({ where: { id: existing.id }, data });
    return res.json(mapBooking(booking));
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ error: "This email already has a booking for the event" });
    next(error);
  }
});

app.delete("/api/bookings/:id", async (req, res, next) => {
  try {
    const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Booking not found" });
    await prisma.booking.delete({ where: { id: existing.id } });
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Request body must contain valid JSON" });
  }
  console.error(err);
  return res.status(500).json({ error: "Something went wrong on the server" });
});

module.exports = app;
