/**
 * =============================================================================
 * DataBridgeAI — Auth Repository
 * =============================================================================
 *
 * Purpose: Handles complex database queries related to authentication.
 * Mostly wraps Prisma client logic.
 * =============================================================================
 */

import { prisma } from '../../database/client.js';

export const authRepository = {
  /**
   * Find a user by their email address.
   */
  async findUserByEmail(email) {
    // In a real implementation, we might need to fetch the password hash here,
    // so we need to ensure the schema has a password field.
    // Wait, the Prisma schema from the last phase didn't have a password field on User!
    // We will need to update the User schema to include `encryptedPassword`.
    return prisma.user.findUnique({
      where: { email },
    });
  },

  /**
   * Create a new tenant, a new user, and assign them as OWNER.
   * Runs in a Prisma Transaction to ensure atomic creation.
   */
  async createTenantWithOwner(userData, tenantData) {
    return prisma.$transaction(async (tx) => {
      // 1. Create Tenant
      const tenant = await tx.tenant.create({
        data: tenantData,
      });

      // 2. Create User
      const user = await tx.user.create({
        data: userData,
      });

      // 3. Create TenantMember (Owner)
      const membership = await tx.tenantMember.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          roleId: 'OWNER',
        },
      });

      return { tenant, user, membership };
    });
  },
  
  /**
   * Updates user password
   */
  async updatePassword(userId, encryptedPassword) {
    return prisma.user.update({
      where: { id: userId },
      data: { encryptedPassword }
    });
  }
};
