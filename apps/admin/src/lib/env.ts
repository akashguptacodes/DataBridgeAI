/**
 * =============================================================================
 * DataBridgeAI — Environment Configuration
 * =============================================================================
 *
 * Purpose: Type-safe access to environment variables. All env vars are
 * accessed through this module — never directly via process.env in components.
 *
 * Why this file exists:
 *   Direct process.env access is error-prone (typos, missing vars, no types).
 *   This module provides a validated, typed interface and a single place
 *   to add defaults or validation.
 * =============================================================================
 */

/**
 * Type-safe environment configuration.
 * All public env vars must be prefixed with NEXT_PUBLIC_ in Next.js.
 */
export const env = {
  /** Backend API base URL */
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",

  /** Python AI service base URL */
  aiUrl: process.env.NEXT_PUBLIC_AI_URL ?? "http://localhost:8000",

  /** Frontend application URL */
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",

  /** Current environment */
  nodeEnv: process.env.NODE_ENV ?? "development",

  /** Whether we're running in production */
  isProduction: process.env.NODE_ENV === "production",
} as const;
