// src/services/eventService.js
const Ticket = require('../models/ticketModel');
const mongoose = require('mongoose');

const RESERVATION_TTL_MS = 5 * 60 * 1000; // 5 min

/**
 * Clear expired reservations before any booking attempt.
 */
exports.clearExpiredReservations = async (eventId) => {
  await Ticket.updateMany(
    { eventId, status: 'reserved', reservedUntil: { $lt: new Date() } },
    { $set: { status: 'available' }, $unset: { reservedBy: '', reservedUntil: '' } }
  );
};

/**
 * Reserve one available ticket atomically.
 */
exports.reserveTicket = async (eventId, userId) => {
  await this.clearExpiredReservations(eventId);

  // Prevent double reservation
  const existing = await Ticket.findOne({
    eventId,
    reservedBy: userId,
    status: 'reserved'
  });
  if (existing) return { error: 'Already reserved', ticket: existing };

  const reservedUntil = new Date(Date.now() + RESERVATION_TTL_MS);
  const ticket = await Ticket.findOneAndUpdate(
    { eventId, status: 'available' },
    { $set: { status: 'reserved', reservedBy: userId, reservedUntil } },
    { new: true }
  );

  if (!ticket) return { error: 'No available tickets' };
  return { ticket, reservedUntil };
};

/**
 * Confirm ticket (simulate payment)
 */
exports.confirmTicket = async (ticketId, userId) => {
  const ticket = await Ticket.findOne({ _id: ticketId, reservedBy: userId });
  if (!ticket) return { error: 'Ticket not found or not reserved by you' };

  if (ticket.reservedUntil < Date.now()) {
    await Ticket.findByIdAndUpdate(ticketId, {
      $set: { status: 'available' },
      $unset: { reservedBy: '', reservedUntil: '' }
    });
    return { error: 'Reservation expired' };
  }

  ticket.status = 'paid';
  ticket.bookedBy = userId;
  ticket.bookedAt = new Date();
  await ticket.save();

  return { ticket };
};

/**
 * Recent bookings for manager dashboard
 */
exports.getRecentBookings = async (eventId) => {
  return Ticket.aggregate([
    { $match: { eventId: new mongoose.Types.ObjectId(eventId), status: 'paid' } },
    { $sort: { bookedAt: -1 } },
    {
      $lookup: {
        from: 'users',
        localField: 'bookedBy',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $group: {
        _id: '$user._id',
        name: { $first: '$user.name' },
        email: { $first: '$user.email' },
        bookings: { $push: { ticketId: '$_id', bookedAt: '$bookedAt' } }
      }
    },
    { $limit: 5 }
  ]);
};
