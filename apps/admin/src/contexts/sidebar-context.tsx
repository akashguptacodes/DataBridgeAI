/**
 * =============================================================================
 * DataBridgeAI — Sidebar Context
 * =============================================================================
 *
 * Purpose: Manages sidebar open/collapsed state across the dashboard layout.
 * Desktop: toggle between expanded and collapsed sidebar.
 * Mobile: toggle between hidden and visible (drawer) sidebar.
 *
 * Usage:
 *   const { isCollapsed, isMobileOpen, toggleSidebar } = useSidebar();
 * =============================================================================
 */

"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

interface SidebarContextValue {
  /** Whether the desktop sidebar is collapsed */
  isCollapsed: boolean;

  /** Whether the mobile sidebar drawer is open */
  isMobileOpen: boolean;

  /** Toggle desktop sidebar collapsed state */
  toggleSidebar: () => void;

  /** Toggle mobile sidebar drawer */
  toggleMobileSidebar: () => void;

  /** Close mobile sidebar drawer */
  closeMobileSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextValue | undefined>(
  undefined
);

interface SidebarProviderProps {
  children: ReactNode;
}

/**
 * Provides sidebar state to the dashboard layout and navigation components.
 */
export function SidebarProvider({ children }: SidebarProviderProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const toggleMobileSidebar = useCallback(() => {
    setIsMobileOpen((prev) => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      isCollapsed,
      isMobileOpen,
      toggleSidebar,
      toggleMobileSidebar,
      closeMobileSidebar,
    }),
    [isCollapsed, isMobileOpen, toggleSidebar, toggleMobileSidebar, closeMobileSidebar]
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

/**
 * Hook to access sidebar state.
 *
 * @throws Error if used outside SidebarProvider
 */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
