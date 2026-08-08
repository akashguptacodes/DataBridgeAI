/**
 * =============================================================================
 * DataBridgeAI — Health Controller
 * =============================================================================
 *
 * Purpose: Provides a standard response for monitoring systems.
 * =============================================================================
 */

import { successResponse } from '../../utils/response.js';
import { now } from '../../utils/date.js';
import { config } from '../../config/env.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * @route GET /api/v1/health
 * @desc  Returns application health status
 */
export const checkHealth = asyncHandler(async (req, res) => {
  const healthData = {
    status: 'OK',
    uptime: process.uptime(),
    environment: config.nodeEnv,
    version: process.env.npm_package_version || '0.1.0',
    timestamp: now(),
  };

  res.status(200).json(successResponse('System is healthy', healthData));
});
