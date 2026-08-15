import { Router } from 'express';
import { prisma } from '../../database/client.js';
import { logger } from '../../logger/index.js';
import { authenticate } from '../../middlewares/auth.js';


const router = Router();

router.use(authenticate);

// GET /api/v1/dashboard/stats
router.get('/stats', async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Run aggregations in parallel
    const [totalConversations, totalDocuments, recentMessages] = await Promise.all([
      prisma.conversation.count({ where: { userId } }),
      prisma.document.count({ where: { userId } }),
      prisma.message.findMany({
        where: { conversation: { userId } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { conversation: true }
      })
    ]);

    // Also count total messages
    const totalMessages = await prisma.message.count({
      where: { conversation: { userId } }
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
