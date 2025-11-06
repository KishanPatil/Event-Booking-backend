const express = require('express');
const router = express.Router();
const { verifyToken, isManager } = require('../middleware/authMiddleware');
const {
  getEvents,
  reserveTicket,
  confirmTicket,
  getRecentBookings,
  getEventById
} = require('../controllers/eventController');

router.get('/', verifyToken, getEvents);
router.post('/:eventId/reserve', verifyToken, reserveTicket);
router.post('/confirm', verifyToken, confirmTicket);
router.get('/:eventId/recent-bookings', verifyToken, isManager, getRecentBookings);
router.get('/:eventId', verifyToken, getEventById);


module.exports = router;
