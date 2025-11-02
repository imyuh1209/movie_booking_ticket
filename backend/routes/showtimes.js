const express = require('express');
const { 
  getShowtimes,
  getShowtime,
  createShowtime,
  updateShowtime,
  deleteShowtime,
  getShowtimesByMovie,
  getShowtimesByDate,
  updateAvailableSeats
} = require('../controllers/showtimes');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getShowtimes)
  .post(protect, authorize('admin'), createShowtime);

router.route('/:id')
  .get(getShowtime)
  .put(protect, authorize('admin'), updateShowtime)
  .delete(protect, authorize('admin'), deleteShowtime);

router.get('/movie/:movieId', getShowtimesByMovie);
router.get('/date/:date', getShowtimesByDate);
router.put('/:id/seats', protect, updateAvailableSeats);

module.exports = router;