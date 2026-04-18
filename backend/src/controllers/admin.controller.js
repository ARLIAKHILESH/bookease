const { prisma } = require('../utils/prisma');
const { AppError } = require('../middleware/error.middleware');

const getStats = async (req, res) => {
  const [totalUsers, totalBookings, totalRevenue, totalServices] = await Promise.all([
    prisma.user.count(),
    prisma.booking.count(),
    prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
    prisma.service.count({ where: { isActive: true } }),
  ]);
  res.json({
    totalUsers,
    totalBookings,
    totalRevenue: totalRevenue._sum.amount || 0,
    totalServices,
  });
};

const getUsers = async (req, res) => {
  const { search, role, page = 1, limit = 20 } = req.query;
  const where = {
    ...(search && { OR: [{ name: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] }),
    ...(role && { role }),
  };
  const users = await prisma.user.findMany({
    where, skip: (page - 1) * limit, take: Number(limit),
    select: { id: true, name: true, email: true, role: true, isBanned: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
};

const banUser = async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new AppError('User not found', 404);
  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: { isBanned: !user.isBanned },
  });
  res.json({ isBanned: updated.isBanned });
};

const getProviders = async (req, res) => {
  const providers = await prisma.provider.findMany({
    include: { user: { select: { name: true, email: true, avatar: true } }, services: { select: { id: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(providers);
};

const approveProvider = async (req, res) => {
  const provider = await prisma.provider.update({
    where: { id: req.params.id },
    data: { isApproved: true },
  });
  res.json(provider);
};

const getBookings = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const bookings = await prisma.booking.findMany({
    where: status ? { status } : {},
    skip: (page - 1) * limit, take: Number(limit),
    include: {
      user: { select: { name: true, email: true } },
      service: { select: { name: true } },
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(bookings);
};

const manageCategories = async (req, res) => {
  const { name, slug, icon } = req.body;
  const category = await prisma.category.create({ data: { name, slug, icon } });
  res.status(201).json(category);
};

module.exports = { getStats, getUsers, banUser, getProviders, approveProvider, getBookings, manageCategories };
