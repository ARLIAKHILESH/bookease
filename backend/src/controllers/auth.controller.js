const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { generateTokens, verifyRefreshToken } = require('../utils/jwt');
const { AppError } = require('../middleware/error.middleware');

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['CUSTOMER', 'PROVIDER']).default('CUSTOMER'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const register = async (req, res) => {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError('Email already registered', 409);

  const hashed = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, password: hashed, role: data.role },
  });

  // If provider, create provider profile
  if (data.role === 'PROVIDER') {
    await prisma.provider.create({ data: { userId: user.id } });
  }

  const tokens = generateTokens(user.id, user.role);
  res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, ...tokens });
};

const login = async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.password) throw new AppError('Invalid credentials', 401);
  if (user.isBanned) throw new AppError('Account suspended', 403);

  const valid = await bcrypt.compare(data.password, user.password);
  if (!valid) throw new AppError('Invalid credentials', 401);

  const tokens = generateTokens(user.id, user.role);
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }, ...tokens });
};

const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError('Refresh token required', 400);
  const decoded = verifyRefreshToken(refreshToken);
  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user) throw new AppError('User not found', 404);
  const tokens = generateTokens(user.id, user.role);
  res.json(tokens);
};

const logout = (req, res) => {
  // Stateless JWT — client deletes tokens
  res.json({ message: 'Logged out' });
};

const googleCallback = (req, res) => {
  const tokens = generateTokens(req.user.id, req.user.role);
  res.redirect(`${process.env.FRONTEND_URL}/auth/callback?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`);
};

module.exports = { register, login, refreshToken, logout, googleCallback };
