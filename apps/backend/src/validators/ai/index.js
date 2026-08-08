/**
 * =============================================================================
 * DataBridgeAI — AI Config Validators
 * =============================================================================
 */

import { z } from 'zod';

export const updateAIConfigSchema = {
  body: z.object({
    provider: z.enum(['OPENAI', 'GEMINI', 'CLAUDE', 'OLLAMA']),
    managed: z.boolean().optional(),
    apiKey: z.string().optional(),
    model: z.string().min(1, 'Model name is required'),
    temperature: z.number().min(0).max(2).optional(),
    maxTokens: z.number().positive().optional(),
  }),
};
