/**
 * =============================================================================
 * DataBridgeAI — Winston Logger
 * =============================================================================
 *
 * Purpose: Centralized logging instance using Winston.
 * Provides standardized logging format and multiple transports.
 * =============================================================================
 */

import winston from 'winston';
import { config } from '../config/env.js';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom format for console output
const consoleFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

export const logger = winston.createLogger({
  level: config.isDevelopment ? 'debug' : 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }), // Capture stack trace for errors
    winston.format.json() // Default to JSON for structural logging
  ),
  defaultMeta: { service: 'databridgeai-backend' },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        consoleFormat
      ),
    }),
    
    // Future: Add File transports, CloudWatch, Datadog, etc. here
  ],
});
