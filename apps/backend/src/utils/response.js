/**
 * =============================================================================
 * DataBridgeAI — Standard API Response Format
 * =============================================================================
 *
 * Purpose: Provides utility functions to format API responses consistently.
 * =============================================================================
 */

/**
 * Formats a successful API response.
 * @param {string} message - Success message
 * @param {Object} [data] - The payload to return
 * @returns {Object} Standardized success format
 */
export const successResponse = (message, data = null) => {
  const response = {
    success: true,
    message,
  };
  
  if (data !== null && data !== undefined) {
    response.data = data;
  }
  
  return response;
};

/**
 * Formats a failure API response.
 * @param {string} message - Error message
 * @param {Object|string} [error] - Detailed error info or validation errors
 * @returns {Object} Standardized failure format
 */
export const errorResponse = (message, error = null) => {
  const response = {
    success: false,
    message,
  };
  
  if (error !== null && error !== undefined) {
    response.error = error;
  }
  
  return response;
};
