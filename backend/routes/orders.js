const express = require('express');
const { createOrder } = require('../controllers/orders');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/create-order', protect, createOrder);

module.exports = router;