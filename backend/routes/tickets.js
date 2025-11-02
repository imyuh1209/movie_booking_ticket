const express = require('express');
const { 
  bookTicket,
  getMyTickets,
  getTicket,
  updatePaymentStatus,
  cancelTicket,
  getAllTickets
} = require('../controllers/tickets');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, bookTicket)
  .get(protect, authorize('admin'), getAllTickets);

router.get('/mytickets', protect, getMyTickets);

router.route('/:id')
  .get(protect, getTicket)
  .delete(protect, cancelTicket);

router.put('/:id/payment', protect, updatePaymentStatus);

module.exports = router;