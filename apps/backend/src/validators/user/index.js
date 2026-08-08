/**
 * =============================================================================
 * DataBridgeAI — User Validators
 * =============================================================================
 */

import { z } from 'zod';

export const createUserSchema = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
  }),
};

export const inviteMemberSchema = {
  body: z.object({
    email: z.string().email('Invalid email address'),
    role: z.enum(['OWNER', 'ADMIN', 'ANALYST', 'VIEWER']),
  }),
};
