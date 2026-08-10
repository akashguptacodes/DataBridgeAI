/**
 * =============================================================================
 * DataBridgeAI — Tenant Resolver Middleware
 * =============================================================================
 *
 * Purpose: Extracts the tenant slug from the request headers/hostname.
 * Validates the tenant exists in the database and mounts it to `req.tenant`.
 * Supports localhost development and multi-subdomain architectures.
 * =============================================================================
 */

import { prisma } from '../database/client.js';
import { NotFoundError } from '../errors/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const resolveTenant = asyncHandler(async (req, res, next) => {
  // 1. Try x-tenant-slug header first
  let slug = req.headers['x-tenant-slug'];
  
  // 2. Fallback: Parse frontend host from x-forwarded-host, Origin or Referer
  if (!slug) {
    let frontendHost = req.headers['x-forwarded-host'] || req.hostname || '';
    const origin = req.headers.origin || req.headers.referer || '';
    
    if (!req.headers['x-forwarded-host'] && origin) {
      try {
        const url = new URL(origin);
        frontendHost = url.hostname;
      } catch (e) {
        // ignore invalid urls
      }
    }
    
    const isLocalhost = frontendHost === 'localhost' || frontendHost === '127.0.0.1';
    
    if (!isLocalhost && frontendHost.split('.').length >= 2) {
      slug = frontendHost.split('.')[0];
    }
  }

  // 3. Bypass tenant resolution for platform admin routes
  if (slug === 'admin') {
    req.tenant = null;
    return next();
  }

  if (!slug) {
    throw new NotFoundError('Tenant identifier not found in request');
  }

  // 4. Lookup tenant in DB
  const tenant = await prisma.tenant.findUnique({
    where: { slug }
  });

  if (!tenant) {
    throw new NotFoundError(`Tenant with slug '${slug}' not found`);
  }

  if (tenant.status !== 'ACTIVE') {
    throw new NotFoundError('This tenant is inactive or suspended');
  }

  // 5. Attach to Request
  req.tenant = tenant;
  
  next();
});
