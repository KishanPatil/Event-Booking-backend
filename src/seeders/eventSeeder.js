const Event = require('../models/eventModel');
const Ticket = require('../models/ticketModel');

exports.seedEvents = async () => {
  await Event.deleteMany();
  await Ticket.deleteMany();

  const events = [
    {
      name: "Tech Conference 2025",
      date: new Date("2025-12-20"),
      location: "Pune",
      totalTickets: 100,
      description: "A conference on emerging tech trends."
    },
    {
      name: "Music Fest Goa",
      date: new Date("2025-11-15"),
      location: "Goa",
      totalTickets: 50,
      description: "Live music and beach vibes."
    }
  ];

  const createdEvents = await Event.insertMany(events);

  // 🔹 Auto-create tickets for each event
  for (const event of createdEvents) {
    const tickets = Array.from({ length: event.totalTickets }, () => ({
      eventId: event._id,
      status: 'available',
    }));
    await Ticket.insertMany(tickets);
    console.log(`🎟️ Created ${tickets.length} tickets for "${event.name}"`);
  }

  console.log("✅ Events and Tickets seeded successfully!");
};
