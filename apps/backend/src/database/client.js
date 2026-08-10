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

let url = config.databaseUrl || '';
if (url.includes('pooler') && !url.includes('pgbouncer=true')) {
  url += (url.includes('?') ? '&' : '?') + 'pgbouncer=true';
}

// Setup Prisma Client with basic query logging in development
export const prisma = new PrismaClient({
  datasources: { db: { url } },
  log: config.isDevelopment ? ['query', 'info', 'warn', 'error'] : ['error'],
});

// Middleware or Prisma extensions can be configured here if necessary.
