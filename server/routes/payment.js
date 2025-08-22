const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createPaymentIntent,
  confirmPayment,
  getStripeConfig
} = require('../controllers/paymentController');

// @desc    Get Stripe config
// @route   GET /api/payment/config
// @access  Public
router.get('/config', getStripeConfig);

// @desc    Create payment intent
// @route   POST /api/payment/create-intent
// @access  Private
router.post('/create-intent', protect, createPaymentIntent);

// @desc    Confirm payment
// @route   POST /api/payment/confirm
// @access  Private
router.post('/confirm', protect, confirmPayment);

module.exports = router;