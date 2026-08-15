/**
 * =============================================================================
 * DataBridgeAI — Sidebar Component
 * =============================================================================
 *
 * Purpose: Desktop sidebar navigation. Supports collapsible state.
 * Renders navigation groups and links.
 * =============================================================================
 */

"use client";

import { ChevronLeft, ChevronRight, LayoutDashboard, MessageSquare, Settings, Database, Code, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/contexts/sidebar-context";
import { NavLink } from "./nav-link";
import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { NavGroup } from "@/types";

// Navigation definition
const navGroups: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "AI Chat", href: "/chat", icon: MessageSquare },
      { label: "Documents", href: "/documents", icon: FileText },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "General", href: "/settings?tab=general", icon: Settings },
      { label: "Database", href: "/settings?tab=database", icon: Database },
      { label: "Developer", href: "/settings/developer", icon: Code },
    ],
  },
];

export function Sidebar() {
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <aside
      className={cn(
        "hidden h-screen flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300 md:flex",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b px-4">
        <Logo collapsed={isCollapsed} />
        {!isCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground"
            onClick={toggleSidebar}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        <div className="flex flex-col gap-6 px-2">
          {navGroups.map((group, index) => (
            <div key={index} className="flex flex-col gap-1">
              {!isCollapsed && (
                <div className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  {group.title}
                </div>
              )}
              {group.items.map((item, itemIndex) => (
                <NavLink key={itemIndex} item={item} isCollapsed={isCollapsed} />
              ))}
            </div>
          ))}
        </div>
      </ScrollArea>

      {isCollapsed && (
        <div className="flex h-14 items-center justify-center border-t">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground"
            onClick={toggleSidebar}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </aside>
  );
}
