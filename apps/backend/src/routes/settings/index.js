import { Router } from 'express';
import { prisma } from '../../database/client.js';
import { logger } from '../../logger/index.js';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';
import { authorize } from '../../middlewares/rbac.js';

const router = Router();

router.use(authenticate);
router.use(resolveTenant);
router.use(authorize());

// GET /api/v1/settings/tenant
router.get('/tenant', async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        status: true,
        createdAt: true
      }
    });

    return res.json({ tenant });
  } catch (error) {
    logger.error('Settings fetch error:', error);
    next(error);
  }
});

// PUT /api/v1/settings/tenant
router.put('/tenant', authorize('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: { name },
      select: {
        id: true,
        name: true,
        slug: true
      }
    });

    return res.json({ success: true, tenant: updated });
  } catch (error) {
    logger.error('Settings update error:', error);
    next(error);
  }
});

export default router;
