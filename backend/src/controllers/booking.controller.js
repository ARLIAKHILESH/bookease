const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { acquireSlotLock, releaseSlotLock } = require('../utils/redis');
const { AppError } = require('../middleware/error.middleware');

const bookingSchema = z.object({
  serviceId: z.string().uuid(),
  slotId: z.string().uuid(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

const createBooking = async (req, res) => {
  const data = bookingSchema.parse(req.body);

  // Step 1: Acquire Redis lock to prevent double booking
  const lockAcquired = await acquireSlotLock(data.slotId);
  if (!lockAcquired) {
    throw new AppError('This slot is currently being booked. Please try another slot.', 409);
  }

  try {
    // Step 2: Use a transaction — slot check + booking creation are atomic
    const booking = await prisma.$transaction(async (tx) => {
      const slot = await tx.slot.findUnique({ where: { id: data.slotId } });
      if (!slot) throw new AppError('Slot not found', 404);
      if (slot.isBooked || slot.isBlocked) throw new AppError('Slot is no longer available', 409);
      if (slot.serviceId !== data.serviceId) throw new AppError('Slot does not match service', 400);

      const service = await tx.service.findUnique({ where: { id: data.serviceId } });
      if (!service || !service.isActive) throw new AppError('Service not available', 404);

      // Mark slot as booked
      await tx.slot.update({ where: { id: data.slotId }, data: { isBooked: true } });

      // Create booking
      return tx.booking.create({
        data: {
          userId: req.user.id,
          serviceId: data.serviceId,
          slotId: data.slotId,
          address: data.address,
          notes: data.notes,
          totalAmount: service.price,
          status: 'PENDING',
        },
        include: { service: true, slot: true },
      });
    });

    res.status(201).json(booking);
  } finally {
    // Always release the lock
    await releaseSlotLock(data.slotId);
  }
};

const getMyBookings = async (req, res) => {
  const { status } = req.query;
  const bookings = await prisma.booking.findMany({
    where: { userId: req.user.id, ...(status && { status }) },
    include: {
      service: { select: { name: true, images: true, price: true } },
      slot: true,
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(bookings);
};

const getProviderBookings = async (req, res) => {
  const provider = await prisma.provider.findUnique({ where: { userId: req.user.id } });
  if (!provider) throw new AppError('Provider not found', 404);

  const bookings = await prisma.booking.findMany({
    where: { service: { providerId: provider.id } },
    include: {
      user: { select: { name: true, phone: true, avatar: true } },
      service: { select: { name: true } },
      slot: true,
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(bookings);
};

const getBookingById = async (req, res) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { service: true, slot: true, payment: true, user: { select: { name: true, email: true } } },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.userId !== req.user.id && req.user.role === 'CUSTOMER') {
    throw new AppError('Forbidden', 403);
  }
  res.json(booking);
};

const cancelBooking = async (req, res) => {
  const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.userId !== req.user.id && req.user.role !== 'ADMIN') throw new AppError('Forbidden', 403);
  if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
    throw new AppError('Cannot cancel this booking', 400);
  }

  await prisma.$transaction([
    prisma.booking.update({ where: { id: booking.id }, data: { status: 'CANCELLED' } }),
    prisma.slot.update({ where: { id: booking.slotId }, data: { isBooked: false } }),
  ]);

  res.json({ message: 'Booking cancelled' });
};

const completeBooking = async (req, res) => {
  const updated = await prisma.booking.update({
    where: { id: req.params.id },
    data: { status: 'COMPLETED' },
  });
  res.json(updated);
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking, completeBooking, getProviderBookings };
