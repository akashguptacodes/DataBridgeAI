/**
 * =============================================================================
 * DataBridgeAI — Tenant Context
 * =============================================================================
 *
 * Purpose: Provides the current tenant's data to all components via context.
 * Currently uses mock data — future implementation will fetch from the backend.
 *
 * Why this exists:
 *   Multi-tenancy requires every component to know which company it's
 *   rendering for (branding, features, data scoping). Context avoids
 *   prop-drilling tenant data through dozens of components.
 *
 * Usage:
 *   const { tenant, isLoading } = useTenant();
 * =============================================================================
 */

"use client";

import {
  createContext,
  useContext,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import type { Tenant } from "@/types";

/**
 * Shape of the tenant context value.
 */
interface TenantContextValue {
  /** Current tenant data (null if not resolved yet) */
  tenant: Tenant | null;

  /** Whether tenant data is being loaded */
  isLoading: boolean;

  /** Update tenant data (used by middleware/auth flow) */
  setTenant: (tenant: Tenant | null) => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

/**
 * Mock tenant for development.
 * Will be replaced by backend API call in production.
 */
const MOCK_TENANT: Tenant = {
  id: "tenant-dev-001",
  name: "Development Company",
  slug: "dev",
  plan: "pro",
  settings: {
    brandColor: "#6366f1",
    logoUrl: "",
    features: {
      aiChat: true,
      documentUpload: true,
      databaseIntegration: true,
      auditLogs: true,
      billing: true,
    },
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

interface TenantProviderProps {
  children: ReactNode;
}

/**
 * Provides tenant context to the component tree.
 * In development, uses mock data. In production, will fetch from backend.
 */
export function TenantProvider({ children }: TenantProviderProps) {
  const [tenant, setTenant] = useState<Tenant | null>(MOCK_TENANT);
  const [isLoading] = useState(false);

  const value = useMemo(
    () => ({ tenant, isLoading, setTenant }),
    [tenant, isLoading]
  );

  return (
    <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
  );
}

/**
 * Hook to access the current tenant context.
 * Must be used within a TenantProvider.
 *
 * @throws Error if used outside TenantProvider
 */
export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return context;
}
