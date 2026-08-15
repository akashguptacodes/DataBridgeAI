/**
 * =============================================================================
 * DataBridgeAI — Mobile Sidebar Component
 * =============================================================================
 *
 * Purpose: Mobile off-canvas navigation menu using a drawer/sheet.
 * Appears only on small screens.
 * =============================================================================
 */

"use client";

import { LayoutDashboard, MessageSquare, Settings, CreditCard, Users, FileText, Database, User, Shield, Code } from "lucide-react";
import { useSidebar } from "@/contexts/sidebar-context";
import { NavLink } from "./nav-link";
import { Logo } from "@/components/common/logo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { NavGroup } from "@/types";

// Note: In a real app, this definition might be shared with the desktop sidebar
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

export function MobileSidebar() {
  const { isMobileOpen, closeMobileSidebar } = useSidebar();

  // If we wanted controlled mode
  const handleOpenChange = (open: boolean) => {
    if (!open) closeMobileSidebar();
  };

  return (
    <Sheet open={isMobileOpen} onOpenChange={handleOpenChange}>
      <SheetContent side="left" className="w-72 p-0 flex flex-col">
        <SheetHeader className="h-14 border-b flex items-center px-6 justify-center">
          <SheetTitle className="text-left w-full m-0 p-0 flex items-center">
             <Logo />
          </SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="flex-1 py-4">
          <div className="flex flex-col gap-6 px-4">
            {navGroups.map((group, index) => (
              <div key={index} className="flex flex-col gap-1">
                <div className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  {group.title}
                </div>
                {group.items.map((item, itemIndex) => (
                  <NavLink 
                    key={itemIndex} 
                    item={item} 
                    isCollapsed={false} 
                    onClick={closeMobileSidebar}
                  />
                ))}
              </div>
            ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
