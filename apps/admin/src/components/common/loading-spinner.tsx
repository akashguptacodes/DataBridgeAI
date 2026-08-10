/**
 * =============================================================================
 * DataBridgeAI — Loading Spinner Component
 * =============================================================================
 *
 * Purpose: Reusable loading indicator for async operations.
 * Uses CSS animation — no external dependencies.
 * =============================================================================
 */

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  /** Size variant */
  size?: "sm" | "md" | "lg";

  /** Additional CSS classes */
  className?: string;
}

const sizeMap = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-12 w-12",
} as const;

/**
 * Animated loading spinner with configurable size.
 */
export function LoadingSpinner({
  size = "md",
  className,
}: LoadingSpinnerProps) {
  return (
    <Loader2
      className={cn("animate-spin text-muted-foreground", sizeMap[size], className)}
    />
  );
}
