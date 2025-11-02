const express = require('express');
const { getShowtimesForBooking, getSeatsForShowtime, getBookedSeatIds } = require('../controllers/bookings');

const router = express.Router();

// Public aliases used by Flutter app
router.get('/showtimes/:movieId', getShowtimesForBooking);
router.get('/seats/:showtimeId', getSeatsForShowtime);
router.get('/booked-seat/:showtimeId', getBookedSeatIds);

module.exports = router;