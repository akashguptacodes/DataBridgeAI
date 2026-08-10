/**
 * =============================================================================
 * DataBridgeAI — Application Constants
 * =============================================================================
 *
 * Purpose: Centralized, immutable constants used across the application.
 * Prevents magic strings and ensures consistency.
 * =============================================================================
 */

/** Application name displayed in the UI and metadata. */
export const APP_NAME = "DataBridgeAI";

/** Application tagline for metadata and marketing. */
export const APP_DESCRIPTION = "Enterprise AI Analytics Platform";

/**
 * Route paths — single source of truth for all navigation.
 * Components and middleware reference these instead of hardcoded strings.
 */
export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  CHAT: "/chat",
  SETTINGS: "/settings",
  BILLING: "/billing",
  TEAM: "/team",
} as const;

/**
 * Local storage keys — prevents key collisions and typos.
 */
export const STORAGE_KEYS = {
  THEME: "databridgeai-theme",
  SIDEBAR_COLLAPSED: "databridgeai-sidebar-collapsed",
} as const;

/**
 * Default pagination settings for list views.
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PER_PAGE: 20,
} as const;
