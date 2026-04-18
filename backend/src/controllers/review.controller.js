const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { AppError } = require('../middleware/error.middleware');

const reviewSchema = z.object({
  serviceId: z.string().uuid(),
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

const getReviews = async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { serviceId: req.params.serviceId },
    include: { user: { select: { name: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;
  res.json({ reviews, avgRating: avg, total: reviews.length });
};

const createReview = async (req, res) => {
  const data = reviewSchema.parse(req.body);
  const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } });
  if (!booking || booking.userId !== req.user.id) throw new AppError('Booking not found', 404);
  if (booking.status !== 'COMPLETED') throw new AppError('Can only review completed bookings', 400);
  if (booking.review) throw new AppError('Already reviewed this booking', 409);

  const review = await prisma.review.create({
    data: { ...data, userId: req.user.id },
    include: { user: { select: { name: true, avatar: true } } },
  });
  res.status(201).json(review);
};

const deleteReview = async (req, res) => {
  const review = await prisma.review.findUnique({ where: { id: req.params.id } });
  if (!review) throw new AppError('Review not found', 404);
  if (review.userId !== req.user.id && req.user.role !== 'ADMIN') throw new AppError('Forbidden', 403);
  await prisma.review.delete({ where: { id: req.params.id } });
  res.json({ message: 'Review deleted' });
};

module.exports = { getReviews, createReview, deleteReview };
