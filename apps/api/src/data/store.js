const { randomUUID } = require("node:crypto");

const events = [];
const bookings = [];

function resetStore() {
  events.splice(0, events.length,
    {
      id: "creative-summit-2026",
      title: "The Creative Economy Summit",
      summary: "A gathering for the people shaping Africa's next wave of creative business.",
      description: "Meet founders, designers, producers and investors building across the creative economy. Expect practical sessions, honest conversations and room to make useful connections.",
      category: "Business",
      format: "In-person",
      startsAt: "2026-12-12T09:00:00+01:00",
      endsAt: "2026-12-12T17:00:00+01:00",
      venue: "Landmark Centre",
      city: "Lagos",
      country: "Nigeria",
      coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=85",
      host: "The Assembly",
      price: 25000,
      currency: "NGN",
      capacity: 350,
      tags: ["Creative industry", "Networking", "Talks"],
      featured: true
    },
    {
      id: "lagos-design-week",
      title: "Lagos Design Week: Open Studio",
      summary: "A full day of exhibitions, conversations and independent design.",
      description: "Explore work from emerging and established designers, join small-group studio conversations and discover the ideas influencing the next generation of African design.",
      category: "Arts & Culture",
      format: "In-person",
      startsAt: "2026-12-05T10:00:00+01:00",
      endsAt: "2026-12-05T18:00:00+01:00",
      venue: "Wafflesncream HQ",
      city: "Lagos",
      country: "Nigeria",
      coverImage: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1400&q=85",
      host: "Lagos Design Week",
      price: 5000,
      currency: "NGN",
      capacity: 180,
      tags: ["Design", "Exhibition", "Community"],
      featured: true
    },
    {
      id: "future-builders-forum",
      title: "Future Builders Forum",
      summary: "Technology, ideas and the people turning ambitious plans into useful products.",
      description: "A practical technology forum for students, developers and early-stage founders. Hear from product teams, take part in workshops and meet collaborators.",
      category: "Technology",
      format: "Hybrid",
      startsAt: "2026-12-18T11:00:00+01:00",
      endsAt: "2026-12-18T16:30:00+01:00",
      venue: "University of Lagos, Main Auditorium",
      city: "Lagos",
      country: "Nigeria",
      coverImage: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=85",
      host: "Build Africa",
      price: 0,
      currency: "NGN",
      capacity: 500,
      tags: ["Technology", "Students", "Workshops"],
      featured: false
    },
    {
      id: "lagos-afterglow",
      title: "Afterglow: Live Sessions",
      summary: "An evening of live music, new sounds and good company.",
      description: "A carefully curated live music night bringing together rising artists and a few familiar voices. Come early, find your people and stay for the final set.",
      category: "Music",
      format: "In-person",
      startsAt: "2026-12-19T18:00:00+01:00",
      endsAt: "2026-12-19T23:30:00+01:00",
      venue: "The Good Beach",
      city: "Lagos",
      country: "Nigeria",
      coverImage: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=85",
      host: "Afterglow Collective",
      price: 15000,
      currency: "NGN",
      capacity: 900,
      tags: ["Live music", "Culture", "Nightlife"],
      featured: true
    },
    {
      id: "campus-ideas-lab",
      title: "Campus Ideas Lab",
      summary: "A student-led space to test ideas, share work and meet future collaborators.",
      description: "Short talks, practical mini-workshops and open project tables for students building things across design, technology, media and entrepreneurship.",
      category: "Campus",
      format: "In-person",
      startsAt: "2027-01-16T10:00:00+01:00",
      endsAt: "2027-01-16T15:00:00+01:00",
      venue: "University of Lagos, Faculty of Science",
      city: "Lagos",
      country: "Nigeria",
      coverImage: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1400&q=85",
      host: "Campus Creators",
      price: 2000,
      currency: "NGN",
      capacity: 240,
      tags: ["Students", "Ideas", "Community"],
      featured: false
    },
    {
      id: "product-people-online",
      title: "Product People: The Remote Room",
      summary: "A virtual conversation about building products people actually need.",
      description: "Join product managers, researchers and designers for an online conversation about discovery, decision-making and building with real users.",
      category: "Technology",
      format: "Virtual",
      startsAt: "2027-01-21T17:00:00+01:00",
      endsAt: "2027-01-21T19:00:00+01:00",
      venue: "Online",
      city: "Online",
      country: "Global",
      coverImage: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85",
      host: "Product People Lagos",
      price: 0,
      currency: "NGN",
      capacity: 1000,
      tags: ["Product", "Virtual", "Conversation"],
      featured: false
    }
  );

  bookings.splice(0, bookings.length,
    {
      id: randomUUID(),
      eventId: "creative-summit-2026",
      attendeeName: "Ada Okafor",
      attendeeEmail: "ada@example.com",
      createdAt: new Date().toISOString()
    },
    {
      id: randomUUID(),
      eventId: "creative-summit-2026",
      attendeeName: "Tomi Adebayo",
      attendeeEmail: "tomi@example.com",
      createdAt: new Date().toISOString()
    }
  );
}

resetStore();

module.exports = { events, bookings, resetStore, randomUUID };
