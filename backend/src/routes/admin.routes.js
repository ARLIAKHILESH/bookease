// routes/admin.routes.js
const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { getStats, getUsers, banUser, getProviders, approveProvider, getBookings, manageCategories } = require('../controllers/admin.controller');

router.use(authenticate, authorize('ADMIN'));
router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/ban', banUser);
router.get('/providers', getProviders);
router.put('/providers/:id/approve', approveProvider);
router.get('/bookings', getBookings);
router.post('/categories', manageCategories);

module.exports = router;
