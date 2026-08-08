/**
 * =============================================================================
 * DataBridgeAI — Prisma Client Singleton
 * =============================================================================
 *
 * Purpose: Instantiates and exports a single instance of the Prisma Client.
 * Prevents connection limit exhaustion by reusing the client.
 * =============================================================================
 */

import { PrismaClient } from '@prisma/client';
import { config } from '../config/env.js';

// Setup Prisma Client with basic query logging in development
export const prisma = new PrismaClient({
  log: config.isDevelopment ? ['query', 'info', 'warn', 'error'] : ['error'],
});

// Middleware or Prisma extensions can be configured here if necessary.
