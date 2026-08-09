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

    // AI_SERVICE_URL is something like http://localhost:8000
    // We assume the AI service endpoints remain the same
    const aiUrl = `${process.env.AI_SERVICE_URL}/api/v1/agent/run`;
    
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
          // Unescape any escaped quotes or backslashes if needed
          let jsonStr = match[1].replace(/\\\\/g, '\\');
          const parsed = JSON.parse(jsonStr);
          if (parsed.path) {
            formattedResponse.chart_result = { path: parsed.path };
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

// GET /api/v1/chat/chart
router.get('/chart', (req, res, next) => {
  try {
    const chartPath = req.query.path;
    
    if (!chartPath) {
      return res.status(400).json({ error: 'Path is required' });
    }
    
    // Check if path is absolute or relative, but ensure it's a valid file
    const absolutePath = path.resolve(chartPath);
    
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ error: 'Chart not found' });
    }
    
    // Ensure we only serve png files for safety
    if (!absolutePath.endsWith('.png')) {
      return res.status(400).json({ error: 'Invalid file type' });
    }
    
    res.sendFile(absolutePath);
  } catch (error) {
    next(error);
  }
});

export default router;
