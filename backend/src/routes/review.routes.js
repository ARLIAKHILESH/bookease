// routes/review.routes.js
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const { getReviews, createReview, deleteReview } = require('../controllers/review.controller');

router.get('/:serviceId', getReviews);
router.post('/', authenticate, createReview);
router.delete('/:id', authenticate, deleteReview);

module.exports = router;
