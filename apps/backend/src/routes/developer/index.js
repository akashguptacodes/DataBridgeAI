import { Router } from 'express';
import { prisma } from '../../database/client.js';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';
import { authorize } from '../../middlewares/rbac.js';
import crypto from 'crypto';

const router = Router();

// GET /api/v1/developer/keys
router.get('/keys', authenticate, resolveTenant, authorize('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    const keys = await prisma.developerApiKey.findMany({
      where: { tenantId: req.tenant.id },
      select: { id: true, name: true, createdAt: true, lastUsed: true }
    });
    res.json(keys);
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/developer/keys
router.post('/keys', authenticate, resolveTenant, authorize('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    const { name } = req.body;
    
    // Generate raw key
    const prefix = 'dba_';
    const rawSecret = crypto.randomBytes(32).toString('base64url');
    const fullKey = `${prefix}${rawSecret}`;
    
    // Hash it for DB
    const keyHash = crypto.createHash('sha256').update(fullKey).digest('hex');
    
    const newKey = await prisma.developerApiKey.create({
      data: {
        tenantId: req.tenant.id,
        name: name || 'Default Key',
        keyHash
      }
    });
    
    // Return the RAW key ONLY ONCE.
    res.json({ id: newKey.id, name: newKey.name, key: fullKey, createdAt: newKey.createdAt });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/developer/keys/:id
router.delete('/keys/:id', authenticate, resolveTenant, authorize('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    await prisma.developerApiKey.deleteMany({
      where: { id: req.params.id, tenantId: req.tenant.id }
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/developer/verify
// Internal route used by the AI Service to verify incoming MCP requests
router.post('/verify', async (req, res, next) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey) return res.status(401).json({ error: 'API Key missing' });
    
    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    
    const devKey = await prisma.developerApiKey.findFirst({
      where: { keyHash },
      include: { tenant: true }
    });
    
    if (!devKey) return res.status(401).json({ error: 'Invalid API Key' });
    
    // Update last used
    await prisma.developerApiKey.update({
      where: { id: devKey.id },
      data: { lastUsed: new Date() }
    });
    
    res.json({ tenant_id: devKey.tenantId, tenant_slug: devKey.tenant.slug });
  } catch (error) {
    next(error);
  }
});

export default router;
