/**
 * =============================================================================
 * DataBridgeAI — Dashboard Layout
 * =============================================================================
 *
 * Purpose: Main authenticated layout wrapper. Provides the sidebar,
 * top navbar, and content area structure. Handles responsiveness.
 * =============================================================================
 */

"use client";

import type { ReactNode } from "react";
import { SidebarProvider } from "@/contexts/sidebar-context";
import { Sidebar } from "@/components/navigation/sidebar";
import { TopNavbar } from "@/components/navigation/top-navbar";
import { MobileSidebar } from "@/components/navigation/mobile-sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

/**
 * Shell for all authenticated routes.
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <Sidebar />
        <MobileSidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <TopNavbar />
          <main className="flex-1 overflow-y-auto bg-muted/20">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
