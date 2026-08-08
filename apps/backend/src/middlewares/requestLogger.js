/**
 * =============================================================================
 * DataBridgeAI — Request Logger Middleware
 * =============================================================================
 *
 * Purpose: Integrates Morgan with Winston for HTTP request logging.
 * Replaces console.log with Winston's transport streams.
 * =============================================================================
 */

import morgan from 'morgan';
import { logger } from '../logger/index.js';
import { config } from '../config/env.js';

// Morgan stream integration with Winston
const stream = {
  write: (message) => {
    // Strip trailing newline from morgan
    logger.info(message.trim());
  },
};

// Use 'dev' format in development, 'combined' in production
const format = config.isDevelopment ? 'dev' : 'combined';

export const requestLogger = morgan(format, { stream });
