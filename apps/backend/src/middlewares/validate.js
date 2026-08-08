/**
 * =============================================================================
 * DataBridgeAI — Validation Middleware
 * =============================================================================
 *
 * Purpose: Validates request payloads (body, query, params) against Zod schemas.
 * Throws a formatted ValidationError if validation fails.
 * =============================================================================
 */

import { ValidationError } from '../errors/index.js';

/**
 * Validates a request against a Zod schema object.
 * @param {Object} schema - Zod schema containing { body, query, params }
 * @returns {Function} Express middleware function
 */
export const validate = (schema) => async (req, res, next) => {
  try {
    if (schema.params) {
      req.params = await schema.params.parseAsync(req.params);
    }
    if (schema.query) {
      req.query = await schema.query.parseAsync(req.query);
    }
    if (schema.body) {
      req.body = await schema.body.parseAsync(req.body);
    }
    
    next();
  } catch (error) {
    // Check if error is from Zod
    if (error.name === 'ZodError') {
      // Format Zod errors to a flat key-value map
      const formattedErrors = error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      
      return next(new ValidationError('Invalid request data', formattedErrors));
    }
    
    next(error);
  }
};
