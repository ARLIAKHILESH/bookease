// routes/payment.routes.js
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const { createOrder, verifyPayment, handleWebhook, refundPayment } = require('../controllers/payment.controller');

router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verifyPayment);
router.post('/webhook', handleWebhook); // No auth — called by Razorpay directly
router.post('/refund/:bookingId', authenticate, refundPayment);

module.exports = router;
