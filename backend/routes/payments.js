const express = require('express');
const { 
  createPayment,
  processPayment,
  paymentWebhook,
  getPaymentHistory,
  refundPayment,
  getPaymentUrl,
  getPaymentStatus,
  paymentCallbackGet
} = require('../controllers/payments');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.post('/create', protect, createPayment);
router.post('/process/:ticketId', protect, processPayment);
router.post('/webhook', paymentWebhook);
router.get('/history', protect, getPaymentHistory);
router.post('/refund/:ticketId', protect, authorize('admin'), refundPayment);

// Alias endpoints for Flutter app
router.post('/url', protect, getPaymentUrl);
router.get('/:orderId/status', protect, getPaymentStatus);
router.get('/payment-callback', paymentCallbackGet);

module.exports = router;