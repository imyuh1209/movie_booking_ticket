const express = require('express');
const { 
  getMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
  searchMovies,
  getNowShowingMovies,
  getComingSoonMovies
} = require('../controllers/movies');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getMovies)
  .post(protect, authorize('admin'), createMovie);

router.route('/:id')
  .get(getMovie)
  .put(protect, authorize('admin'), updateMovie)
  .delete(protect, authorize('admin'), deleteMovie);

router.get('/search', searchMovies);
router.get('/now-showing', getNowShowingMovies);
router.get('/coming-soon', getComingSoonMovies);

module.exports = router;