/**
 * =============================================================================
 * DataBridgeAI — Theme Context
 * =============================================================================
 *
 * Purpose: Wraps next-themes to provide type-safe theme management.
 * Supports light, dark, and system themes with persistent preference.
 *
 * Why next-themes:
 *   It handles SSR hydration mismatch, localStorage persistence, system
 *   preference detection, and the <html> class attribute — all the hard
 *   parts of theming in Next.js.
 *
 * Usage:
 *   Wrap the app with <ThemeProvider> in the root layout.
 *   Use the useTheme() hook from next-themes in components.
 * =============================================================================
 */

"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * Theme provider that enables light/dark/system mode switching.
 *
 * - attribute="class" — Applies theme via CSS class on <html>
 * - defaultTheme="system" — Follows OS preference by default
 * - enableSystem — Listens for OS theme changes
 * - disableTransitionOnChange — Prevents flash during theme switch
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
