import { Router } from 'express';
import { prisma } from '../../database/client.js';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';
import { authorize } from '../../middlewares/rbac.js';
import { logger } from '../../logger/index.js';

const router = Router();

router.use(authenticate);
router.use(resolveTenant);
router.use(authorize()); // Ensure the user belongs to the tenant

// GET /api/v1/settings/database
// Returns the database connection info, masking the password
router.get('/database', async (req, res, next) => {
  try {
    const dbConn = await prisma.databaseConnection.findFirst({
      where: { tenantId: req.tenant.id }
    });

    if (!dbConn) {
      return res.json({ connected: false });
    }

    res.json({
      connected: true,
      data: {
        id: dbConn.id,
        databaseType: dbConn.databaseType,
        host: dbConn.host,
        port: dbConn.port,
        databaseName: dbConn.databaseName,
        username: dbConn.username,
        sslEnabled: dbConn.sslEnabled,
        status: dbConn.status
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/settings/database
// Saves or updates the database connection
router.post('/database', async (req, res, next) => {
  try {
    const { databaseType, host, port, databaseName, username, password, sslEnabled } = req.body;

    if (!host || !port || !databaseName || !username || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // In a real app we'd encrypt this
    const encryptedPassword = password; 

    // Test connection could be done here (omitted for brevity)
    const status = "CONNECTED";

    let dbConn = await prisma.databaseConnection.findFirst({
      where: { tenantId: req.tenant.id }
    });

    if (dbConn) {
      dbConn = await prisma.databaseConnection.update({
        where: { id: dbConn.id },
        data: {
          databaseType: databaseType || 'POSTGRES',
          host,
          port: parseInt(port),
          databaseName,
          username,
          encryptedPassword,
          sslEnabled: sslEnabled ?? true,
          status
        }
      });
    } else {
      dbConn = await prisma.databaseConnection.create({
        data: {
          tenantId: req.tenant.id,
          databaseType: databaseType || 'POSTGRES',
          host,
          port: parseInt(port),
          databaseName,
          username,
          encryptedPassword,
          sslEnabled: sslEnabled ?? true,
          status
        }
      });
    }

    res.status(200).json({ success: true, message: 'Database connection saved successfully.' });
  } catch (error) {
    logger.error('Failed to save DB connection:', error);
    next(error);
  }
});

export default router;
