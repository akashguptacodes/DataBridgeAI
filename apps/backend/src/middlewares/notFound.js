/**
 * =============================================================================
 * DataBridgeAI — Not Found Middleware
 * =============================================================================
 *
 * Purpose: Catches requests for undefined routes and throws a 404 AppError.
 * This error is then caught by the global errorHandler.
 * =============================================================================
 */

import { NotFoundError } from '../errors/index.js';

export const notFound = (req, res, next) => {
  const err = new NotFoundError(`Can't find ${req.originalUrl} on this server!`);
  next(err);
};
