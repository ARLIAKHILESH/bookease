const Razorpay = require('razorpay');
const crypto = require('crypto');
const { prisma } = require('../utils/prisma');
const { AppError } = require('../middleware/error.middleware');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Step 1: Customer clicks "Pay" — create Razorpay order
const createOrder = async (req, res) => {
  const { bookingId } = req.body;
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { payment: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.userId !== req.user.id) throw new AppError('Forbidden', 403);
  if (booking.payment) throw new AppError('Payment already exists for this booking', 400);

  const order = await razorpay.orders.create({
    amount: Math.round(booking.totalAmount * 100), // Razorpay takes paise
    currency: 'INR',
    receipt: `booking_${bookingId}`,
  });

  const payment = await prisma.payment.create({
    data: {
      bookingId,
      razorpayOrderId: order.id,
      amount: booking.totalAmount,
      status: 'PENDING',
    },
  });

  res.json({ orderId: order.id, amount: order.amount, currency: order.currency, paymentId: payment.id });
};

// Step 2: After Razorpay checkout succeeds on frontend, verify the signature
const verifyPayment = async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  // HMAC-SHA256 verification — NEVER skip this
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSig !== razorpaySignature) {
    throw new AppError('Payment verification failed — invalid signature', 400);
  }

  // Atomically confirm payment + booking
  const payment = await prisma.payment.findUnique({ where: { razorpayOrderId } });
  if (!payment) throw new AppError('Payment record not found', 404);

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { razorpayPaymentId, razorpaySignature, status: 'PAID' },
    }),
    prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: 'CONFIRMED' },
    }),
  ]);

  res.json({ message: 'Payment verified', bookingId: payment.bookingId });
};

// Razorpay calls this endpoint directly for async events (refunds, disputes, etc.)
const handleWebhook = async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const body = req.body; // raw buffer

  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSig !== signature) {
    return res.status(400).json({ message: 'Invalid webhook signature' });
  }

  const event = JSON.parse(body.toString());
  if (event.event === 'payment.failed') {
    const orderId = event.payload.payment.entity.order_id;
    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: orderId } });
    if (payment) {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
    }
  }

  res.json({ received: true });
};

const refundPayment = async (req, res) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.bookingId },
    include: { payment: true },
  });
  if (!booking?.payment?.razorpayPaymentId) throw new AppError('No payment to refund', 400);

  await razorpay.payments.refund(booking.payment.razorpayPaymentId, {
    amount: Math.round(booking.totalAmount * 100),
  });

  await prisma.$transaction([
    prisma.payment.update({ where: { id: booking.payment.id }, data: { status: 'REFUNDED' } }),
    prisma.booking.update({ where: { id: booking.id }, data: { status: 'REFUNDED' } }),
    prisma.slot.update({ where: { id: booking.slotId }, data: { isBooked: false } }),
  ]);

  res.json({ message: 'Refund initiated' });
};

module.exports = { createOrder, verifyPayment, handleWebhook, refundPayment };
