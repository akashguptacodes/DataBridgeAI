/**
 * =============================================================================
 * DataBridgeAI — Auth Routes
 * =============================================================================
 */

import { Router } from 'express';
import { authController } from '../../controllers/auth/index.js';
import { validate } from '../../middlewares/validate.js';
import { signupSchema, loginSchema, changePasswordSchema } from '../../validators/auth/index.js';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';

const router = Router();

// Public Routes (No auth required)
router.post('/signup', resolveTenant, validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

// Protected Routes (Requires auth)
router.use(authenticate);

// Note: /me might want to resolve the tenant to return role context
router.get('/me', resolveTenant, authController.getMe);
router.patch('/change-password', validate(changePasswordSchema), authController.changePassword);

export default router;
