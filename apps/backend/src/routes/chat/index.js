import { Router } from 'express';
import { logger } from '../../logger/index.js';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';
import { authorize } from '../../middlewares/rbac.js';

const router = Router();

// POST /api/v1/chat
router.post('/', authenticate, resolveTenant, authorize('OWNER', 'ADMIN', 'ANALYST'), async (req, res, next) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    // AI_SERVICE_URL is set in Render, defaults to localhost in dev
    const AI_BASE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const aiUrl = `${AI_BASE_URL}/api/v1/agent/run`;
    
    logger.info(`Forwarding question to AI Service: ${aiUrl}`);
    
    const aiResponse = await fetch(aiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question,
        tenant_id: req.tenant.slug
      })
    });
    
    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      logger.error(`AI Service Error: ${errText}`);
      return res.status(aiResponse.status).json({ error: 'Failed to process AI request' });
    }
    
    const data = await aiResponse.json();
    
    // Format the response according to expectations
    let formattedResponse = {
      question: data.question,
      route: data.route,
      answer: data.answer,
      chart_result: null
    };
    
    if (data.chart && data.chart.mcp_output) {
      // Extract the JSON string from TextContent repr
      // [TextContent(type='text', text='{"chart_type": "bar", "path": "..."}', annotations=None)]
      const match = data.chart.mcp_output.match(/text='(\{.*?\})'/);
      if (match && match[1]) {
        try {
          let jsonStr = match[1];
          const parsed = JSON.parse(jsonStr);
          if (parsed.image_path) {
            formattedResponse.chart_result = { path: parsed.image_path };
            if (formattedResponse.route === 'DATABASE') {
              formattedResponse.route = 'DATABASE_WITH_CHART';
            } else if (formattedResponse.route === 'BOTH') {
              formattedResponse.route = 'BOTH_WITH_CHART';
            }
          }
        } catch(e) {
          logger.error('Failed to parse chart MCP output JSON', e);
        }
      }
    }
    
    return res.json(formattedResponse);
    
  } catch (error) {
    logger.error('Chat endpoint error:', error);
    next(error);
  }
});

export default router;
