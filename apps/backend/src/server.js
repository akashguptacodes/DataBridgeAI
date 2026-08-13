/**
 * =============================================================================
 * DataBridgeAI — Server Entry Point
 * =============================================================================
 *
 * Purpose: Initializes the application, connects to DB, and starts HTTP server.
 * Handles graceful shutdowns.
 * =============================================================================
 */

import app from './app.js';
import { config } from './config/env.js';
import { logger } from './logger/index.js';
import { prisma } from './database/client.js';

const PORT = config.port || 5000;

let server;

async function bootstrap() {
  try {
    // 1. Connect to Database (Prisma)
    await prisma.$connect();
    logger.info('✅ Database connection established successfully with Neon Postgres.');

    // 2. Start HTTP Server
    server = app.listen(PORT, () => {
      logger.info(`🚀 DataBridgeAI Server running on port ${PORT} [${config.nodeEnv}]`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
bootstrap();

/**
 * Graceful Shutdown Handlers
 */
const gracefulShutdown = async (signal) => {
  logger.info(`\n${signal} received. Shutting down gracefully...`);
  
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed.');
      // Disconnect Prisma
      await prisma.$disconnect();
      logger.info('Database connection closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  logger.error('❌ UNCAUGHT EXCEPTION! Shutting down...', error);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  logger.error('❌ UNHANDLED REJECTION! Shutting down...', error);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});
