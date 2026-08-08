/**
 * =============================================================================
 * DataBridgeAI — Pagination Utility
 * =============================================================================
 *
 * Purpose: Standardizes offset and limit calculation from query parameters.
 * =============================================================================
 */

/**
 * Extracts and calculates pagination parameters.
 * @param {Object} query - Express req.query object
 * @param {number} defaultLimit - Default items per page (default: 10)
 * @param {number} maxLimit - Max items per page (default: 100)
 * @returns {Object} { page, limit, skip }
 */
export const getPagination = (query, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  let limit = parseInt(query.limit, 10) || defaultLimit;
  
  // Cap the limit
  limit = Math.min(limit, maxLimit);
  
  const skip = (page - 1) * limit;
  
  return { page, limit, skip };
};

/**
 * Formats standard pagination metadata.
 * @param {number} totalItems - Total count of items in DB
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {Object} Metadata object
 */
export const getPaginationMeta = (totalItems, page, limit) => {
  const totalPages = Math.ceil(totalItems / limit);
  
  return {
    totalItems,
    itemsPerPage: limit,
    currentPage: page,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
};
