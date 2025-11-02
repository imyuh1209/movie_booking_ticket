const express = require('express');
const {
  getDashboardStats,
  getAllUsers,
  createUser,
  deleteUser,
  getAllMovies,
  deleteMovie,
  getAllTickets,
  updateTicketStatus
} = require('../controllers/admin');

const { requireAdmin } = require('../middleware/admin');

const router = express.Router();

// Tất cả routes admin đều cần middleware requireAdmin
router.use(requireAdmin);

// Dashboard routes
router.get('/dashboard', getDashboardStats);

// User management routes
router.get('/users', getAllUsers);
router.post('/users', createUser);
router.delete('/users/:id', deleteUser);

// Movie management routes
router.get('/movies', getAllMovies);
router.delete('/movies/:id', deleteMovie);

// Ticket management routes
router.get('/tickets', getAllTickets);
router.put('/tickets/:id/status', updateTicketStatus);

module.exports = router;