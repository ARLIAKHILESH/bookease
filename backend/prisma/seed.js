const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Salon', slug: 'salon', icon: '💇' },
  { name: 'Cleaning', slug: 'cleaning', icon: '🧹' },
  { name: 'Repair', slug: 'repair', icon: '🔧' },
  { name: 'Fitness', slug: 'fitness', icon: '💪' },
  { name: 'Tutoring', slug: 'tutoring', icon: '📚' },
  { name: 'Pet Care', slug: 'pet-care', icon: '🐾' },
];

async function main() {
  console.log('Seeding database...');
  
  // 1. Create Categories
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`Seeded ${CATEGORIES.length} categories.`);

  // 2. Create Admin User
  const adminEmail = 'admin@bookease.com';
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Admin User',
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  console.log('Seeded Admin account: admin@bookease.com / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
