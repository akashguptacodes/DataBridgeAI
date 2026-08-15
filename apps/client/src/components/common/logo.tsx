/**
 * =============================================================================
 * DataBridgeAI — Logo Component
 * =============================================================================
 *
 * Purpose: Brand identity component used in the sidebar header and navbar.
 * Renders the DataBridgeAI name with an icon. Supports collapsed mode
 * where only the icon is shown.
 * =============================================================================
 */

import { BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** Show only the icon (for collapsed sidebar) */
  collapsed?: boolean;

  /** Additional CSS classes */
  className?: string;
}

/**
 * DataBridgeAI brand logo with optional text.
 */
export function Logo({ collapsed = false, className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <BrainCircuit className="h-7 w-7 shrink-0 text-primary" />
      {!collapsed && (
        <span className="text-lg font-bold tracking-tight">
          DataBridgeAI
        </span>
      )}
    </div>
  );
}
