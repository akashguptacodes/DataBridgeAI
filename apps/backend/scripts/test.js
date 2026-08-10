import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

let url = process.env.DATABASE_URL || '';
if (url.includes('pooler') && !url.includes('pgbouncer=true')) {
  url += (url.includes('?') ? '&' : '?') + 'pgbouncer=true';
}

console.log('Testing connection to:', url);
const prisma = new PrismaClient({ datasources: { db: { url } } });

prisma.user.findFirst()
  .then(console.log)
  .catch(console.error)
  .finally(() => prisma.$disconnect());
