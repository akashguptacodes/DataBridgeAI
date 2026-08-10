"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/theme-context";
import { TenantProvider } from "@/contexts/tenant-context";
import { NotificationProvider } from "@/contexts/notification-context";
import { TooltipProvider } from "@/components/ui/tooltip";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <TenantProvider>
          <NotificationProvider>
            <TooltipProvider>
              {children}
            </TooltipProvider>
          </NotificationProvider>
        </TenantProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
