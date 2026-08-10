/**
 * =============================================================================
 * DataBridgeAI — Tenant Service Placeholder
 * =============================================================================
 *
 * Purpose: Service layer for tenant-specific operations.
 * Will fetch tenant branding, config, and feature flags based on subdomain.
 * =============================================================================
 */

import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/endpoints";

/**
 * Placeholder tenant service.
 * Do NOT implement logic yet — this is just architecture scaffolding.
 */
export const tenantService = {
  getConfigBySlug: async (slug: string) => {
    throw new Error("Not implemented");
  },
};
