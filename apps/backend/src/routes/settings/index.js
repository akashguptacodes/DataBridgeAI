/**
 * =============================================================================
 * DataBridgeAI — Settings Routes
 * =============================================================================
 *
 * Purpose: Handles database connection settings for each user.
 * =============================================================================
 */

import { Router } from 'express';
import { prisma } from '../../database/client.js';
import { logger } from '../../logger/index.js';
import { authenticate } from '../../middlewares/auth.js';

const router = Router();

router.use(authenticate);

// GET /api/v1/settings/database — Load existing database connection
router.get('/database', async (req, res, next) => {
  try {
    const connection = await prisma.databaseConnection.findFirst({
      where: { userId: req.user.id }
    });

    if (!connection) {
      return res.json({ connected: false, data: null });
    }

    // Mask password before sending to frontend
    return res.json({
      connected: true,
      data: {
        databaseType: connection.databaseType,
        host: connection.host,
        port: connection.port,
        databaseName: connection.databaseName,
        username: connection.username,
        sslEnabled: connection.sslEnabled,
        status: connection.status,
        lastChecked: connection.lastChecked
      }
    });
  } catch (error) {
    logger.error('Failed to fetch database settings:', error);
    next(error);
  }
});

// POST /api/v1/settings/database — Create or update database connection
router.post('/database', async (req, res, next) => {
  try {
    const { databaseType, host, port, databaseName, username, password, sslEnabled } = req.body;

    if (!host || !databaseName || !username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: host, databaseName, username, password'
      });
    }

    // Check if user already has a connection
    const existing = await prisma.databaseConnection.findFirst({
      where: { userId: req.user.id }
    });

    let connection;
    if (existing) {
      // Update existing connection
      connection = await prisma.databaseConnection.update({
        where: { id: existing.id },
        data: {
          databaseType: databaseType || 'POSTGRES',
          host,
          port: parseInt(port, 10) || 5432,
          databaseName,
          username,
          encryptedPassword: password,
          sslEnabled: sslEnabled ?? true,
          status: 'CONNECTED',
          lastChecked: new Date()
        }
      });
    } else {
      // Create new connection
      connection = await prisma.databaseConnection.create({
        data: {
          userId: req.user.id,
          databaseType: databaseType || 'POSTGRES',
          host,
          port: parseInt(port, 10) || 5432,
          databaseName,
          username,
          encryptedPassword: password,
          sslEnabled: sslEnabled ?? true,
          status: 'CONNECTED',
          lastChecked: new Date()
        }
      });
    }

    logger.info(`Database connection saved for user ${req.user.id}`);

    return res.json({
      success: true,
      message: 'Database connection saved successfully',
      data: {
        databaseType: connection.databaseType,
        host: connection.host,
        port: connection.port,
        databaseName: connection.databaseName,
        username: connection.username,
        sslEnabled: connection.sslEnabled,
        status: connection.status
      }
    });
  } catch (error) {
    logger.error('Failed to save database settings:', error);
    next(error);
  }
});

export default router;
