/**
 * =============================================================================
 * DataBridgeAI — Type Definitions: User
 * =============================================================================
 *
 * Purpose: Defines user and role types used across the frontend for
 * authentication state, team management, and access control.
 * =============================================================================
 */

/**
 * Represents an authenticated user in the platform.
 */
export interface User {
  /** Unique identifier (UUID) */
  id: string;

  /** User's email address */
  email: string;

  /** Display name */
  name: string;

  /** User's role within their tenant */
  role: UserRole;

  /** URL to the user's avatar image */
  avatarUrl: string | null;

  /** ID of the tenant this user belongs to */
  tenantId: string;

  /** ISO 8601 creation timestamp */
  createdAt: string;
}

/**
 * Available user roles, ordered by increasing privilege.
 */
export type UserRole = "viewer" | "member" | "admin" | "owner";
