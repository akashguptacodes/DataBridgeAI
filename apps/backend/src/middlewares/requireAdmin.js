/**
 * =============================================================================
 * DataBridgeAI — Require Platform Admin Middleware
 * =============================================================================
 *
 * Purpose: Ensures the authenticated user is a Platform Admin.
 * MUST be used after `authenticate` middleware.
 * =============================================================================
 */

import { AuthorizationError } from '../errors/index.js';

export const requirePlatformAdmin = (req, res, next) => {
  if (!req.user || !req.user.isPlatformAdmin) {
    return next(new AuthorizationError('Access denied. Platform Admin privileges required.'));
  }
  next();
};
