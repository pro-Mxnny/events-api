const { PrismaClient } = require("@prisma/client");
const { events, bookings } = require("../src/data/store");

const prisma = new PrismaClient();

const formatMap = {
  "In-person": "IN_PERSON",
  Virtual: "VIRTUAL",
  Hybrid: "HYBRID"
};

async function main() {
  for (const event of events) {
    await prisma.event.upsert({
      where: { id: event.id },
      update: {
        title: event.title,
        summary: event.summary,
        description: event.description,
        category: event.category,
        format: formatMap[event.format],
        status: "PUBLISHED",
        startsAt: new Date(event.startsAt),
        endsAt: new Date(event.endsAt),
        venue: event.venue,
        city: event.city,
        country: event.country,
        coverImage: event.coverImage,
        host: event.host,
        price: event.price,
        currency: event.currency,
        capacity: event.capacity,
        tags: event.tags,
        featured: event.featured
      },
      create: {
        id: event.id,
        title: event.title,
        summary: event.summary,
        description: event.description,
        category: event.category,
        format: formatMap[event.format],
        status: "PUBLISHED",
        startsAt: new Date(event.startsAt),
        endsAt: new Date(event.endsAt),
        venue: event.venue,
        city: event.city,
        country: event.country,
        coverImage: event.coverImage,
        host: event.host,
        price: event.price,
        currency: event.currency,
        capacity: event.capacity,
        tags: event.tags,
        featured: event.featured
      }
    });
  }

  for (const booking of bookings) {
    const saved = await prisma.booking.upsert({
      where: {
        eventId_attendeeEmail: {
          eventId: booking.eventId,
          attendeeEmail: booking.attendeeEmail
        }
      },
      update: { attendeeName: booking.attendeeName },
      create: {
        eventId: booking.eventId,
        attendeeName: booking.attendeeName,
        attendeeEmail: booking.attendeeEmail,
        amount: 0,
        currency: "NGN",
        status: "CONFIRMED",
        paymentStatus: "NOT_REQUIRED"
      }
    });

    await prisma.ticket.upsert({
      where: { bookingId: saved.id },
      update: {},
      create: { bookingId: saved.id }
    });
  }

  console.log(`Seeded ${events.length} events and ${bookings.length} sample bookings.`);
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
