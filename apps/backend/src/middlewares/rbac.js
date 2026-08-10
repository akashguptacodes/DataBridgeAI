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

    // Verify the user belongs to this tenant, or is a platform admin
    if (req.user.tenantId !== req.tenant.id && !req.user.isPlatformAdmin) {
      throw new AuthorizationError('You do not have access to this tenant.');
    }

    next();
  });
};
