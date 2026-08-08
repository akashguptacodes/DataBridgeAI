/**
 * =============================================================================
 * DataBridgeAI — Async Handler Utility
 * =============================================================================
 *
 * Purpose: Wraps asynchronous Express middleware and controllers.
 * Replaces the need for writing try/catch blocks in every controller.
 * Passes any caught errors to the next() middleware (global error handler).
 * =============================================================================
 */

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
