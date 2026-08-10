/**
 * =============================================================================
 * DataBridgeAI — Type Definitions: API
 * =============================================================================
 *
 * Purpose: Defines standardized API response types used across all service
 * calls. These types enforce a consistent contract between frontend and backend.
 * =============================================================================
 */

/**
 * Standard API response wrapper.
 * Every backend endpoint returns this shape.
 */
export interface ApiResponse<T = unknown> {
  /** Whether the request succeeded */
  success: boolean;

  /** Response payload (present on success) */
  data?: T;

  /** Error details (present on failure) */
  error?: ApiError;

  /** Pagination metadata (for list endpoints) */
  meta?: PaginationMeta;
}

/**
 * Standardized error shape from the backend.
 */
export interface ApiError {
  /** Machine-readable error code (e.g., "TENANT_NOT_FOUND") */
  code: string;

  /** Human-readable error message */
  message: string;

  /** Field-level validation errors */
  details?: Record<string, string[]>;
}

/**
 * Pagination metadata for list endpoints.
 */
export interface PaginationMeta {
  /** Current page number (1-indexed) */
  page: number;

  /** Items per page */
  perPage: number;

  /** Total number of items */
  total: number;

  /** Total number of pages */
  totalPages: number;
}
