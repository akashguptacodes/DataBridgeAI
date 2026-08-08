/**
 * =============================================================================
 * DataBridgeAI — Error Handler Middleware
 * =============================================================================
 *
 * Purpose: Centralized Express error handling.
 * Catches all errors thrown in routes, logs them, and formats them securely.
 * =============================================================================
 */

import { logger } from '../logger/index.js';
import { errorResponse } from '../utils/response.js';
import { AppError } from '../errors/index.js';
import { config } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Log error using Winston
  if (!error.isOperational) {
    logger.error('Unhandled Error:', err);
  } else {
    logger.warn(`Operational Error: ${err.message}`);
  }

  // Fallback values
  const statusCode = error.statusCode || 500;
  let message = error.message || 'Internal Server Error';

  // Handle specific known libraries (e.g. Prisma codes)
  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      message = 'Duplicate field value entered';
      error = new AppError(message, 409);
    }
    // Add more Prisma errors as needed
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid token. Please log in again.';
    error = new AppError(message, 401);
  }
  
  if (err.name === 'TokenExpiredError') {
    message = 'Your token has expired. Please log in again.';
    error = new AppError(message, 401);
  }

  // Validation Error specifics
  let details = null;
  if (error.errors) {
    details = error.errors;
  }

  // Prepare standard response
  const responseData = errorResponse(message, details);

  // Inject stack trace in development
  if (config.isDevelopment && !error.isOperational) {
    responseData.stack = err.stack;
  }

  res.status(statusCode).json(responseData);
};
