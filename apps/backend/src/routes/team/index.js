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

// GET /api/v1/team
router.get('/', async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;

    const users = await prisma.user.findMany({
      where: { tenantId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isActive: true,
        isPlatformAdmin: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ users });
  } catch (error) {
    logger.error('Team fetch error:', error);
    next(error);
  }
});

export default router;
