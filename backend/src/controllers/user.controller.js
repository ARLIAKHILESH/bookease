const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { AppError } = require('../middleware/error.middleware');
const cloudinary = require('../utils/cloudinary');

const getMe = async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, phone: true, avatar: true, role: true, createdAt: true },
  });
  res.json(user);
};

const updateMe = async (req, res) => {
  const schema = z.object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
  });
  const data = schema.parse(req.body);
  const user = await prisma.user.update({ where: { id: req.user.id }, data });
  res.json({ id: user.id, name: user.name, email: user.email, phone: user.phone });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user.password) throw new AppError('OAuth accounts cannot change password', 400);
  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) throw new AppError('Current password is incorrect', 400);
  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });
  res.json({ message: 'Password updated' });
};

const uploadAvatar = async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const result = await cloudinary.uploader.upload(req.file.path, { folder: 'avatars' });
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatar: result.secure_url },
  });
  res.json({ avatar: user.avatar });
};

module.exports = { getMe, updateMe, changePassword, uploadAvatar };
