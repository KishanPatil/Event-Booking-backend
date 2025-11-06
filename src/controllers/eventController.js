const Event = require('../models/eventModel');
const Ticket = require('../models/ticketModel');
const eventService = require('../services/eventService');

exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find();
    const result = await Promise.all(events.map(async (ev) => {
      const available = await Ticket.countDocuments({ eventId: ev._id, status: 'available' });
      return { ...ev.toObject(), availableTickets: available };
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.reserveTicket = async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.userId;

  const result = await eventService.reserveTicket(eventId, userId);
  if (result.error) return res.status(400).json({ message: result.error });
  res.json({
    message: 'Ticket reserved successfully',
    ticketId: result.ticket._id,
    reservedUntil: result.reservedUntil
  });
};

exports.confirmTicket = async (req, res) => {
  const { ticketId } = req.body;
  const userId = req.user.userId;

  const result = await eventService.confirmTicket(ticketId, userId);
  if (result.error) return res.status(400).json({ message: result.error });
  res.json({ message: 'Payment successful, ticket confirmed', ticket: result.ticket });
};

exports.getRecentBookings = async (req, res) => {
  const { eventId } = req.params;
  try {
    const recent = await eventService.getRecentBookings(eventId);
    res.json(recent);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const available = await Ticket.countDocuments({ eventId, status: 'available' });
    res.json({ ...event.toObject(), availableTickets: available });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
