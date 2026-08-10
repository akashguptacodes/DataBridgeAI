/**
 * =============================================================================
 * DataBridgeAI — Type Definitions: Tenant
 * =============================================================================
 *
 * Purpose: Defines the shape of tenant-related data structures used across
 * the frontend. These types represent a company/organization in the
 * multi-tenant architecture.
 *
 * Why this file exists:
 *   Multi-tenancy is central to DataBridgeAI. Every component that renders
 *   tenant-specific UI depends on these types. Centralizing them prevents
 *   type drift across the application.
 * =============================================================================
 */

/**
 * Represents a single tenant (company/organization) in the platform.
 */
export interface Tenant {
  /** Unique identifier (UUID) */
  id: string;

  /** Company display name */
  name: string;

  /** URL-safe subdomain slug (e.g., "acme-corp") */
  slug: string;

  /** Current subscription plan */
  plan: TenantPlan;

  /** Tenant-specific configuration */
  settings: TenantSettings;

  /** ISO 8601 creation timestamp */
  createdAt: string;

  /** ISO 8601 last update timestamp */
  updatedAt: string;
}

/**
 * Available subscription plans.
 */
export type TenantPlan = "free" | "pro" | "enterprise";

/**
 * Tenant-specific configuration options.
 */
export interface TenantSettings {
  /** Primary brand color (hex) */
  brandColor: string;

  /** Company logo URL */
  logoUrl: string;

  /** Enabled feature flags */
  features: TenantFeatures;
}

/**
 * Feature flags that can be toggled per tenant.
 */
export interface TenantFeatures {
  aiChat: boolean;
  documentUpload: boolean;
  databaseIntegration: boolean;
  auditLogs: boolean;
  billing: boolean;
}
