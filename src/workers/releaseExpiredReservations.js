// src/workers/releaseExpiredReservations.js
const Ticket = require('../models/ticketModel');

async function releaseExpired() {
  const now = new Date();
  const res = await Ticket.updateMany(
    { status: 'reserved', reservedUntil: { $lte: now } },
    { $set: { status: 'available' }, $unset: { reservedBy: "", reservedUntil: "" } }
  );
  if (res.modifiedCount > 0) {
    console.log(`[worker] released ${res.modifiedCount} expired reservations`);
  }
}

function startCleaner(intervalMs = 30 * 1000) {
  setInterval(() => {
    releaseExpired().catch(e => console.error('[worker] error', e));
  }, intervalMs);
}

module.exports = { startCleaner };
