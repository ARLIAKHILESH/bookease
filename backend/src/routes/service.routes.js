const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const {
  getServices, getServiceById, getServicesByCategory,
  createService, updateService, deleteService
} = require('../controllers/service.controller');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// Public
router.get('/', getServices);
router.get('/category/:slug', getServicesByCategory);
router.get('/:id', getServiceById);

// Provider only
router.post('/', authenticate, authorize('PROVIDER'), upload.array('images', 5), createService);
router.put('/:id', authenticate, authorize('PROVIDER'), upload.array('images', 5), updateService);
router.delete('/:id', authenticate, authorize('PROVIDER', 'ADMIN'), deleteService);

module.exports = router;
