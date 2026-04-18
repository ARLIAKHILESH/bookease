const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { AppError } = require('../middleware/error.middleware');

const slotSchema = z.object({
  serviceId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
});

const getSlots = async (req, res) => {
  const { date } = req.query;
  const where = {
    serviceId: req.params.serviceId,
    isBlocked: false,
    startTime: date
      ? { gte: new Date(date), lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1)) }
      : { gte: new Date() },
  };
  const slots = await prisma.slot.findMany({ where, orderBy: { startTime: 'asc' } });
  res.json(slots);
};

const createSlot = async (req, res) => {
  const data = slotSchema.parse(req.body);
  const provider = await prisma.provider.findUnique({ where: { userId: req.user.id } });
  if (!provider) throw new AppError('Provider not found', 404);

  const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
  if (!service || service.providerId !== provider.id) throw new AppError('Service not found or not yours', 404);

  const slot = await prisma.slot.create({ data });
  res.status(201).json(slot);
};

const blockSlot = async (req, res) => {
  const slot = await prisma.slot.update({
    where: { id: req.params.id },
    data: { isBlocked: true },
  });
  res.json(slot);
};

const deleteSlot = async (req, res) => {
  const slot = await prisma.slot.findUnique({ where: { id: req.params.id } });
  if (!slot) throw new AppError('Slot not found', 404);
  if (slot.isBooked) throw new AppError('Cannot delete a booked slot', 400);
  await prisma.slot.delete({ where: { id: req.params.id } });
  res.json({ message: 'Slot deleted' });
};

module.exports = { getSlots, createSlot, blockSlot, deleteSlot };
