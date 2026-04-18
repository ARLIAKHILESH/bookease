const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { AppError } = require('../middleware/error.middleware');
const cloudinary = require('../utils/cloudinary');

const serviceSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  duration: z.coerce.number().positive(),
  categoryId: z.string().uuid(),
});

const getServices = async (req, res) => {
  const { search, categoryId, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
  const where = {
    isActive: true,
    ...(search && { name: { contains: search, mode: 'insensitive' } }),
    ...(categoryId && { categoryId }),
    ...(minPrice || maxPrice) && {
      price: {
        ...(minPrice && { gte: parseFloat(minPrice) }),
        ...(maxPrice && { lte: parseFloat(maxPrice) }),
      },
    },
  };

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      where, skip: (page - 1) * limit, take: Number(limit),
      include: {
        category: true,
        provider: { include: { user: { select: { name: true, avatar: true } } } },
        reviews: { select: { rating: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.service.count({ where }),
  ]);

  const servicesWithRating = services.map(s => ({
    ...s,
    avgRating: s.reviews.length ? (s.reviews.reduce((a, r) => a + r.rating, 0) / s.reviews.length).toFixed(1) : null,
    reviewCount: s.reviews.length,
  }));

  res.json({ services: servicesWithRating, total, page: Number(page), pages: Math.ceil(total / limit) });
};

const getServiceById = async (req, res) => {
  const service = await prisma.service.findUnique({
    where: { id: req.params.id },
    include: {
      category: true,
      provider: { include: { user: { select: { name: true, avatar: true, phone: true } } } },
      reviews: { include: { user: { select: { name: true, avatar: true } } }, orderBy: { createdAt: 'desc' } },
    },
  });
  if (!service) throw new AppError('Service not found', 404);
  res.json(service);
};

const getServicesByCategory = async (req, res) => {
  const category = await prisma.category.findUnique({ where: { slug: req.params.slug } });
  if (!category) throw new AppError('Category not found', 404);
  const services = await prisma.service.findMany({
    where: { categoryId: category.id, isActive: true },
    include: { provider: { include: { user: { select: { name: true } } } } },
  });
  res.json({ category, services });
};

const createService = async (req, res) => {
  const data = serviceSchema.parse(req.body);
  const provider = await prisma.provider.findUnique({ where: { userId: req.user.id } });
  if (!provider) throw new AppError('Provider profile not found', 404);
  if (!provider.isApproved) throw new AppError('Provider not approved yet', 403);

  let images = [];
  if (req.files?.length) {
    const uploads = await Promise.all(req.files.map(f => cloudinary.uploader.upload(f.path)));
    images = uploads.map(u => u.secure_url);
  }

  const service = await prisma.service.create({
    data: { ...data, providerId: provider.id, images },
    include: { category: true },
  });
  res.status(201).json(service);
};

const updateService = async (req, res) => {
  const data = serviceSchema.partial().parse(req.body);
  const service = await prisma.service.findUnique({ where: { id: req.params.id }, include: { provider: true } });
  if (!service) throw new AppError('Service not found', 404);
  if (service.provider.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError('Forbidden', 403);
  }

  let images = service.images;
  if (req.files?.length) {
    const uploads = await Promise.all(req.files.map(f => cloudinary.uploader.upload(f.path)));
    images = uploads.map(u => u.secure_url);
  }

  const updated = await prisma.service.update({ where: { id: req.params.id }, data: { ...data, images } });
  res.json(updated);
};

const deleteService = async (req, res) => {
  await prisma.service.update({ where: { id: req.params.id }, data: { isActive: false } });
  res.json({ message: 'Service deactivated' });
};

module.exports = { getServices, getServiceById, getServicesByCategory, createService, updateService, deleteService };
