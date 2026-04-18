// routes/booking.routes.js
const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const {
  createBooking, getMyBookings, getBookingById,
  cancelBooking, completeBooking, getProviderBookings
} = require('../controllers/booking.controller');

router.use(authenticate);
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/provider', authorize('PROVIDER'), getProviderBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);
router.put('/:id/complete', authorize('PROVIDER'), completeBooking);

module.exports = router;
