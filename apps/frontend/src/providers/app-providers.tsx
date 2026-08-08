/**
 * =============================================================================
 * DataBridgeAI — App Providers
 * =============================================================================
 *
 * Purpose: Composes all context providers in the correct nesting order.
 * This is the single composition root for global state — the root layout
 * wraps children with this component.
 *
 * Provider Order (outermost → innermost):
 *   1. ThemeProvider — must be outermost for CSS class injection
 *   2. TenantProvider — tenant data needed by all feature providers
 *   3. NotificationProvider — notifications available everywhere
 *   4. TooltipProvider — required by shadcn/ui Tooltip components
 *
 * Why a separate file:
 *   Keeps the root layout clean and makes provider order explicit.
 *   Adding a new global provider requires only editing this file.
 * =============================================================================
 */

"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/contexts/theme-context";
import { TenantProvider } from "@/contexts/tenant-context";
import { NotificationProvider } from "@/contexts/notification-context";
import { TooltipProvider } from "@/components/ui/tooltip";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Root provider composition. Wraps the entire application.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <TenantProvider>
        <NotificationProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </NotificationProvider>
      </TenantProvider>
    </ThemeProvider>
  );
}
