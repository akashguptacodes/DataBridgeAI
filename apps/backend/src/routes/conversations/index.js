import { Router } from 'express';
import { prisma } from '../../database/client.js';
import { logger } from '../../logger/index.js';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';
import { authorize } from '../../middlewares/rbac.js';

const router = Router();

// Ensure all conversation routes are authenticated and have a tenant resolved
router.use(authenticate);
router.use(resolveTenant);
router.use(authorize('OWNER', 'ADMIN', 'ANALYST')); // Ensures user has AI capabilities

// POST /api/v1/conversations - Create a new conversation
router.post('/', async (req, res, next) => {
  try {
    const { title = 'New Conversation' } = req.body;
    
    const conversation = await prisma.conversation.create({
      data: {
        title,
        userId: req.user.id,
        tenantId: req.tenant.id
      }
    });
    
    res.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/conversations - List user's conversations for current tenant
router.get('/', async (req, res, next) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        userId: req.user.id,
        tenantId: req.tenant.id
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });
    
    res.json(conversations);
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/conversations/:id - Get a single conversation with messages
router.get('/:id', async (req, res, next) => {
  try {
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
        tenantId: req.tenant.id
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    });
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/conversations/:id - Delete a conversation
router.delete('/:id', async (req, res, next) => {
  try {
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
        tenantId: req.tenant.id
      }
    });
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    await prisma.conversation.delete({
      where: { id: conversation.id }
    });
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/conversations/:id/messages - Send a message to an existing conversation
router.post('/:id/messages', async (req, res, next) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }
    
    // Verify ownership
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
        tenantId: req.tenant.id
      }
    });
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    // Update title if it's the first message
    if (conversation.title === 'New Conversation') {
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { title: question.substring(0, 50) }
      });
    }

    // Save USER message
    const userMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'USER',
        content: JSON.stringify({ text: question }) // Store consistently as JSON
      }
    });
    
    // Forward to AI Service
    const aiUrl = `${process.env.AI_SERVICE_URL}/api/v1/agent/run`;
    logger.info(`Forwarding question to AI Service: ${aiUrl}`);
    
    const aiResponse = await fetch(aiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        tenant_id: req.tenant.slug // Pass slug as tenant_id to Python service
      })
    });
    
    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      logger.error(`AI Service Error: ${errText}`);
      return res.status(aiResponse.status).json({ error: 'Failed to process AI request' });
    }
    
    const data = await aiResponse.json();
    
    // Format response and handle charts
    let aiContent = data.answer || "I couldn't generate an answer.";
    let route = data.route;
    let chartUrl = null;
    
    if (data.chart && data.chart.mcp_output) {
      const match = data.chart.mcp_output.match(/text='(\{.*?\})'/);
      if (match && match[1]) {
        try {
          let jsonStr = match[1];
          const parsed = JSON.parse(jsonStr);
          if (parsed.image_path) {
            chartUrl = parsed.image_path; // Now a Cloudinary URL
            aiContent = aiContent.replace(/https:\/\/res\.cloudinary\.com\/[^\s)]+/g, "").trim();
          }
        } catch (e) {
          logger.error('Failed to parse chart MCP output JSON', e);
        }
      }
    } 

    const aiMessageContent = JSON.stringify({
      text: aiContent,
      route: route
    });

    // Save ASSISTANT message
    const assistantMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'ASSISTANT',
        content: aiMessageContent,
        chartUrl: chartUrl
      }
    });
    
    // Also touch the conversation updatedAt
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() }
    });
    
    // Return both so frontend can easily append
    res.json({ userMessage, assistantMessage });
    
  } catch (error) {
    logger.error('Conversation message error:', error);
    next(error);
  }
});

export default router;
