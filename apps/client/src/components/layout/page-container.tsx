/**
 * =============================================================================
 * DataBridgeAI — Page Container Component
 * =============================================================================
 *
 * Purpose: Reusable wrapper for page content to ensure consistent
 * padding and max-width.
 * =============================================================================
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn("container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl", className)}>
      {children}
    </div>
  );
}
