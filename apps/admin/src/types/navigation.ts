/**
 * =============================================================================
 * DataBridgeAI — Type Definitions: Navigation
 * =============================================================================
 *
 * Purpose: Defines the shape of navigation items used by the sidebar
 * and other navigation components.
 * =============================================================================
 */

import type { LucideIcon } from "lucide-react";

/**
 * A single navigation link in the sidebar.
 */
export interface NavItem {
  /** Display label */
  label: string;

  /** Route path (e.g., "/dashboard") */
  href: string;

  /** Lucide icon component */
  icon: LucideIcon;

  /** Whether this item is disabled */
  disabled?: boolean;

  /** Optional badge text (e.g., "New", "3") */
  badge?: string;
}

/**
 * A group of navigation items with a section header.
 */
export interface NavGroup {
  /** Section header label */
  title: string;

  /** Navigation items in this group */
  items: NavItem[];
}
