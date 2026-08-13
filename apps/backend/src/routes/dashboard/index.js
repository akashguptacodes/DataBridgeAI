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

// GET /api/v1/dashboard/stats
router.get('/stats', async (req, res, next) => {
  try {
    const tenantId = req.tenant.id;

    // Run aggregations in parallel
    const [totalConversations, totalDocuments, recentMessages] = await Promise.all([
      prisma.conversation.count({ where: { tenantId } }),
      prisma.document.count({ where: { tenantId } }),
      prisma.message.findMany({
        where: { conversation: { tenantId } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { conversation: true }
      })
    ]);

    // Also count total messages
    const totalMessages = await prisma.message.count({
      where: { conversation: { tenantId } }
    });

    return res.json({
      stats: {
        conversations: totalConversations,
        documents: totalDocuments,
        messages: totalMessages,
        activeAgents: 1 
      },
      recentActivity: recentMessages
    });
  } catch (error) {
    logger.error('Dashboard stats error:', error);
    next(error);
  }
});

export default router;
