// =============================================================================
// DataBridgeAI — Shared Type Definitions
// =============================================================================
//
// Purpose:
//   JSDoc type definitions shared between the frontend and backend applications.
//   These types define the contract for entities that cross service boundaries
//   (API requests/responses, domain objects, configuration).
//
// Why this file exists:
//   In a monorepo with separate frontend and backend apps, type definitions
//   can drift apart — leading to runtime errors when the API response shape
//   doesn't match the frontend's expectations. This package is the single
//   source of truth for cross-service types.
//
// Usage:
//   Import types in other packages via:
//   /** @type {import('@databridgeai/shared-types').User} */
//
// =============================================================================

/**
 * @typedef {Object} User
 * @property {string} id - Unique user identifier (UUID)
 * @property {string} email - User's email address
 * @property {string} name - User's display name
 * @property {string} role - User's role within the tenant
 * @property {string} tenantId - ID of the tenant this user belongs to
 * @property {string} createdAt - ISO 8601 creation timestamp
 * @property {string} updatedAt - ISO 8601 last update timestamp
 */

/**
 * @typedef {Object} Tenant
 * @property {string} id - Unique tenant identifier (UUID)
 * @property {string} name - Company/organization name
 * @property {string} slug - URL-safe subdomain slug
 * @property {string} plan - Subscription plan (free, pro, enterprise)
 * @property {Object} settings - Tenant-specific configuration
 * @property {string} createdAt - ISO 8601 creation timestamp
 */

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Whether the request succeeded
 * @property {*} [data] - Response payload (present on success)
 * @property {Object} [error] - Error details (present on failure)
 * @property {string} [error.code] - Machine-readable error code
 * @property {string} [error.message] - Human-readable error message
 * @property {Object} [meta] - Pagination and metadata
 */

/**
 * @typedef {Object} AuditLogEntry
 * @property {string} id - Unique log entry identifier
 * @property {string} tenantId - Tenant this action belongs to
 * @property {string} userId - User who performed the action
 * @property {string} action - Action performed (e.g., 'chat.query', 'team.invite')
 * @property {Object} details - Action-specific details
 * @property {string} createdAt - ISO 8601 timestamp
 */

// Future types will be added as the platform evolves.
