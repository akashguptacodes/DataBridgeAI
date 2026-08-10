/**
 * =============================================================================
 * DataBridgeAI — Admin Routes
 * =============================================================================
 *
 * Purpose: Routes for platform administration.
 * Protected by authentication and requireAdmin middleware.
 * =============================================================================
 */

import { Router } from 'express';
import { adminController } from '../../controllers/admin/index.js';
import { authenticate } from '../../middlewares/auth.js';
import { requirePlatformAdmin } from '../../middlewares/requireAdmin.js';

export const adminRouter = Router();

adminRouter.use(authenticate, requirePlatformAdmin);

adminRouter.get('/tenants', adminController.getTenants);
adminRouter.post('/tenants', adminController.createTenant);
adminRouter.delete('/tenants/:id', adminController.deleteTenant);
