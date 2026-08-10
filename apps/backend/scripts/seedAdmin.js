import { PrismaClient } from '@prisma/client';
const url = process.env.DATABASE_URL + '&pgbouncer=true';
const prisma = new PrismaClient({ datasources: { db: { url } } });

import { hashPassword } from '../src/utils/hash.js';

async function seedAdmin() {
  const email = 'admin@databridgeai.com';
  const password = 'AdminPassword123!';

  console.log(`Checking if admin user ${email} exists...`);
  
  let admin = await prisma.user.findUnique({
    where: { email }
  });

  if (admin) {
    console.log('Admin user already exists. Updating password and permissions...');
    const encryptedPassword = await hashPassword(password);
    admin = await prisma.user.update({
      where: { email },
      data: {
        encryptedPassword,
        isPlatformAdmin: true,
        isActive: true,
      }
    });
    console.log('Admin user updated successfully.');
  } else {
    console.log('Creating new admin user...');
    const encryptedPassword = await hashPassword(password);
    admin = await prisma.user.create({
      data: {
        name: 'Platform Administrator',
        email,
        encryptedPassword,
        isPlatformAdmin: true,
        isActive: true,
      }
    });
    console.log('Admin user created successfully.');
  }

  console.log(`
========================================
ADMIN CREDENTIALS
========================================
Email:    ${email}
Password: ${password}
========================================
  `);
}

seedAdmin()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
