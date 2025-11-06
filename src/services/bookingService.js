// src/services/bookingService.js
const mongoose = require('mongoose');
const Ticket = require('../models/ticketModel');
const Event = require('../models/eventModel');
const { emitAvailability } = require('../utils/socket'); // optional

const RESERVATION_TTL_MS = process.env.RESERVATION_TTL_MS ? parseInt(process.env.RESERVATION_TTL_MS) : 2 * 60 * 1000;

async function reserveTickets(eventId, userId, seats = 1) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      // Fetch available tickets (locked by session)
      const avail = await Ticket.find({ eventId, status: 'available' })
        .limit(seats)
        .session(session)
        .exec();

      if (avail.length < seats) {
        const availableCount = await Ticket.countDocuments({ eventId, status: 'available' }).session(session);
        throw { status: 409, message: 'Not enough tickets available', availableCount };
      }

      const ids = avail.map(t => t._id);
      const reservedUntil = new Date(Date.now() + RESERVATION_TTL_MS);

      const { modifiedCount } = await (await Ticket.updateMany(
        { _id: { $in: ids }, status: 'available' },
        { $set: { status: 'reserved', reservedBy: userId, reservedUntil } },
        { session }
      ));

      if (modifiedCount !== ids.length) {
        throw { status: 409, message: 'Race condition: please retry' };
      }

      // Emit availability update (optional)
      try {
        const availableCount = await Ticket.countDocuments({ eventId, status: 'available' }).session(session);
        emitAvailability(eventId.toString(), { availableCount });
      } catch (e) { /* non-blocking */ }

      return { ticketIds: ids, reservedUntil };
    });
  } finally {
    session.endSession();
  }
}

/**
 * Confirm booking (simulate payment)
 * - ticketIds: array of ticket ObjectId strings
 * - paid: boolean (if true -> set to paid)
 */
async function confirmBooking(eventId, userId, ticketIds = [], paid = true) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const now = new Date();

      // Only tickets that are reserved by this user and not expired can be confirmed
      const filter = {
        _id: { $in: ticketIds.map(id => mongoose.Types.ObjectId(id)) },
        eventId: mongoose.Types.ObjectId(eventId),
        status: 'reserved',
        reservedBy: userId,
        reservedUntil: { $gt: now }
      };

      if (paid) {
        const res = await Ticket.updateMany(filter, {
          $set: { status: 'paid', bookedBy: userId, bookedAt: new Date() },
          $unset: { reservedBy: '', reservedUntil: '' }
        }, { session });

        if (res.modifiedCount !== ticketIds.length) {
          // Some tickets failed to confirm
          throw { status: 409, message: 'Some tickets could not be confirmed (maybe expired or reserved by others)' };
        }
      } else {
        // release tickets
        await Ticket.updateMany(filter, {
          $set: { status: 'available' },
          $unset: { reservedBy: '', reservedUntil: '' }
        }, { session });
      }

      // emit availability
      try {
        const availableCount = await Ticket.countDocuments({ eventId, status: 'available' }).session(session);
        emitAvailability(eventId.toString(), { availableCount });
      } catch (e) {}

      return { confirmed: paid, ticketIds, bookedAt: paid ? new Date() : null };
    });
  } finally {
    session.endSession();
  }
}

module.exports = {
  reserveTickets,
  confirmBooking,
  RESERVATION_TTL_MS
};
