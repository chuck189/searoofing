import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create Roles
  const ownerRole = await prisma.role.upsert({
    where: { name: 'Owner' },
    update: {},
    create: { name: 'Owner' },
  });

  const cashierRole = await prisma.role.upsert({
    where: { name: 'Cashier' },
    update: {},
    create: { name: 'Cashier' },
  });

  const dispatchRole = await prisma.role.upsert({
    where: { name: 'Dispatch' },
    update: {},
    create: { name: 'Dispatch' },
  });

  // Create default Owner user
  const hashedPassword = await bcrypt.hash('password123', 10);
  await prisma.user.upsert({
    where: { email: 'owner@roofmaster.local' },
    update: {},
    create: {
      email: 'owner@roofmaster.local',
      firstName: 'Admin',
      lastName: 'Owner',
      passwordHash: hashedPassword,
      roleId: ownerRole.id,
    },
  });

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });