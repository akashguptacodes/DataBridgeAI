/**
 * =============================================================================
 * DataBridgeAI — Environment Configuration
 * =============================================================================
 *
 * Purpose: Centralized environment variable validation and export.
 * Fails fast if required environment variables are missing.
 * =============================================================================
 */

import dotenv from 'dotenv';

// Load .env file
dotenv.config();

const requiredEnvVars = [
  'PORT',
  'NODE_ENV',
  'DATABASE_URL',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'AI_SERVICE_URL',
  'REDIS_URL'
];

// Validate required environment variables
const missing = requiredEnvVars.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

// Export a frozen configuration object
export const config = Object.freeze({
  port: parseInt(process.env.PORT, 10),
  nodeEnv: process.env.NODE_ENV,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  aiServiceUrl: process.env.AI_SERVICE_URL,
  redisUrl: process.env.REDIS_URL,
  
  // Token expiration config
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
  
  // Computed values
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
});
