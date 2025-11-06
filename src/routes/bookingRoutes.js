const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

router.post('/:eventId/reserve', bookingController.reserve);

module.exports = router;
