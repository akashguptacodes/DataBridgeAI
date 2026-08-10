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
    const { name, slug } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: 'Name and slug are required' });
    }

    // Check if slug is taken
    const existing = await prisma.tenant.findUnique({ where: { slug } });
    if (existing) {
      return res.status(400).json({ error: 'Tenant slug is already in use' });
    }

    const tenant = await prisma.tenant.create({
      data: { name, slug },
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
