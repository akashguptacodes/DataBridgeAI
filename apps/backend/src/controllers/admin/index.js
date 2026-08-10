/**
 * =============================================================================
 * DataBridgeAI — Admin Controller
 * =============================================================================
 *
 * Purpose: Handles HTTP req/res for Platform Admin APIs.
 * =============================================================================
 */

import { prisma } from '../../database/client.js';
import { successResponse } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const adminController = {
  // GET /api/v1/admin/tenants
  getTenants: asyncHandler(async (req, res) => {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { members: true },
        },
      },
    });

    res.status(200).json(successResponse('Tenants retrieved successfully', tenants));
  }),

  // POST /api/v1/admin/tenants
  createTenant: asyncHandler(async (req, res) => {
    const { email, slug } = req.body;

    if (!email || !slug) {
      return res.status(400).json({ error: 'Email and slug are required' });
    }

    // Check if slug or email is taken
    const existingSlug = await prisma.tenant.findUnique({ where: { slug } });
    if (existingSlug) {
      return res.status(400).json({ error: 'Tenant slug is already in use' });
    }

    const existingEmail = await prisma.tenant.findUnique({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ error: 'Tenant email is already in use' });
    }

    // Using email as the initial name if name isn't provided, or we can just require a generic name.
    // The user requested "create tenant by email and slug", so name might not be provided. We'll derive a name from the email.
    const name = email.split('@')[0];

    const tenant = await prisma.tenant.create({
      data: { name, email, slug },
    });

    res.status(201).json(successResponse('Tenant created successfully', tenant));
  }),

  // DELETE /api/v1/admin/tenants/:id
  deleteTenant: asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Delete in transaction to avoid orphan records, or let Prisma handle cascade if configured
    await prisma.$transaction([
      prisma.tenantMember.deleteMany({ where: { tenantId: id } }),
      // You may need to delete other related records (conversations, documents) if cascade isn't set up
      prisma.tenant.delete({ where: { id } }),
    ]);

    res.status(200).json(successResponse('Tenant deleted successfully'));
  }),
};
