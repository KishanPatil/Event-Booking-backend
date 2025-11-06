// src/controllers/bookingController.js
const bookingService = require('../services/bookingService');

exports.reserve = async (req, res, next) => {
  try {
    const { seats } = req.body;
    const { eventId } = req.params;
    const result = await bookingService.reserveTickets(eventId, req.user.id, seats || 1);
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

exports.confirm = async (req, res, next) => {
  try {
    const { ticketIds, paid } = req.body;
    const { eventId } = req.params;
    const result = await bookingService.confirmBooking(eventId, req.user.id, ticketIds || [], paid === true);
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};
