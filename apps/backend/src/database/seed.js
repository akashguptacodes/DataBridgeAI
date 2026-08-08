/**
 * =============================================================================
 * DataBridgeAI — Prisma Seed Script
 * =============================================================================
 *
 * Purpose: Generates initial development data for a Single-Database Multi-Tenant
 * application. Safe to run repeatedly (clears data before seeding).
 * =============================================================================
 */

import { PrismaClient, TenantStatus, RoleType, DatabaseType, AIProvider } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Clear existing data
  console.log('🧹 Clearing existing data...');
  // Note: Due to cascading deletes, deleting Tenants and Users should clear everything else.
  await prisma.tenant.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Global Users
  console.log('👤 Creating users...');
  const owner = await prisma.user.create({
    data: {
      name: 'Alice Owner',
      email: 'alice@acmecorp.com',
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'Bob Admin',
      email: 'bob@acmecorp.com',
    },
  });

  const viewer = await prisma.user.create({
    data: {
      name: 'Charlie Viewer',
      email: 'charlie@acmecorp.com',
    },
  });

  // 3. Create Tenant
  console.log('🏢 Creating tenant...');
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Acme Corp',
      slug: 'acme',
      status: TenantStatus.ACTIVE,
    },
  });

  // 4. Create Tenant Memberships
  console.log('🔗 Assigning roles...');
  await prisma.tenantMember.createMany({
    data: [
      { userId: owner.id, tenantId: tenant.id, roleId: RoleType.OWNER },
      { userId: admin.id, tenantId: tenant.id, roleId: RoleType.ADMIN },
      { userId: viewer.id, tenantId: tenant.id, roleId: RoleType.VIEWER },
    ],
  });

  // 5. Create AI Configuration
  console.log('🤖 Creating AI configuration...');
  await prisma.aIConfiguration.create({
    data: {
      tenantId: tenant.id,
      provider: AIProvider.OPENAI,
      managed: false,
      encryptedApiKey: 'encrypted_sk-dummy-key',
      model: 'gpt-4o',
    },
  });

  // 6. Create Database Connection (Mock credentials)
  console.log('🗄️ Creating Database configuration...');
  await prisma.databaseConnection.create({
    data: {
      tenantId: tenant.id,
      databaseType: DatabaseType.POSTGRES,
      host: 'db.acmecorp.com',
      port: 5432,
      databaseName: 'acme_analytics',
      username: 'acme_ro',
      encryptedPassword: 'encrypted_db_password',
      sslEnabled: true,
      status: 'CONNECTED',
    },
  });

  console.log('✅ Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
