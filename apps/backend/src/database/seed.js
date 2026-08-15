import { PrismaClient } from '@prisma/client';
const url = process.env.DATABASE_URL + '&pgbouncer=true';
const prisma = new PrismaClient({ datasources: { db: { url } } });

async function main() {
  console.log("Seeding removed during B2C refactor.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
