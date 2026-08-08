/**
 * =============================================================================
 * DataBridgeAI — RBAC Authorization Middleware
 * =============================================================================
 *
 * Purpose: Role-Based Access Control.
 * Ensures the authenticated user (`req.user`) has the correct role
 * within the current tenant (`req.tenant`).
 * MUST be called AFTER `authenticate` and `resolveTenant`.
 * =============================================================================
 */

import { AuthorizationError } from '../errors/index.js';
import { prisma } from '../database/client.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Checks if the user has the required roles for the current tenant context.
 * @param  {...string} allowedRoles - e.g., 'OWNER', 'ADMIN'
 */
export const authorize = (...allowedRoles) => {
  return asyncHandler(async (req, res, next) => {
    // Safety check ensuring previous middlewares ran
    if (!req.user || !req.tenant) {
      throw new Error('authorize() called before authenticate() or resolveTenant()');
    }

    // Lookup user's membership in the current tenant
    const membership = await prisma.tenantMember.findUnique({
      where: {
        userId_tenantId: {
          userId: req.user.id,
          tenantId: req.tenant.id,
        }
      }
    });

    if (!membership) {
      throw new AuthorizationError('You are not a member of this tenant.');
    }

    // Verify role
    if (allowedRoles.length > 0 && !allowedRoles.includes(membership.roleId)) {
      throw new AuthorizationError(`Access denied. Requires one of: ${allowedRoles.join(', ')}`);
    }

    // Attach role to request for potential downstream use
    req.userRole = membership.roleId;

    next();
  });
};
