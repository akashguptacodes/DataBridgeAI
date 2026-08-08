/**
 * =============================================================================
 * DataBridgeAI — Chat Validators
 * =============================================================================
 */

import { z } from 'zod';

export const createChatSessionSchema = {
  body: z.object({
    title: z.string().min(1, 'Title is required'),
  }),
};

export const sendChatMessageSchema = {
  params: z.object({
    sessionId: z.string().uuid(),
  }),
  body: z.object({
    content: z.string().min(1, 'Message content cannot be empty'),
  }),
};
