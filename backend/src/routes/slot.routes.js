// routes/slot.routes.js
const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { getSlots, createSlot, blockSlot, deleteSlot } = require('../controllers/slot.controller');

router.get('/:serviceId', getSlots); // public
router.post('/', authenticate, authorize('PROVIDER'), createSlot);
router.put('/:id/block', authenticate, authorize('PROVIDER'), blockSlot);
router.delete('/:id', authenticate, authorize('PROVIDER', 'ADMIN'), deleteSlot);

module.exports = router;
