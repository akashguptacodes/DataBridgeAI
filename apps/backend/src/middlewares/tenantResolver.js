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
  // 1. Prioritize x-tenant-slug header (usually injected by Edge Middleware/Proxy)
  let slug = req.headers['x-tenant-slug'];

  // 2. Fallback: Parse hostname if header is missing
  if (!slug) {
    const hostname = req.hostname || '';
    
    // Ignore direct IP, localhost, and root domains
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
    
    // Assuming root domain is databridgeai.com, subdomains are client.databridgeai.com
    // In a real app, this logic might be more robust using a list of protected domains.
    if (!isLocalhost && hostname.split('.').length >= 3) {
      slug = hostname.split('.')[0];
    }
  }

  // If no slug is found, it means the user is hitting the root domain or an invalid endpoint.
  // For multi-tenant SaaS, almost all API calls except root marketing require a tenant context.
  if (!slug) {
    throw new NotFoundError('Tenant identifier not found in request');
  }

  // 3. Lookup tenant in DB
  const tenant = await prisma.tenant.findUnique({
    where: { slug }
  });

  if (!tenant) {
    throw new NotFoundError(`Tenant with slug '${slug}' not found`);
  }

  if (tenant.status !== 'ACTIVE') {
    throw new NotFoundError('This tenant is inactive or suspended');
  }

  // 4. Attach to Request
  req.tenant = tenant;
  
  next();
});
