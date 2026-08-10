/**
 * =============================================================================
 * DataBridgeAI — Nav Link Component
 * =============================================================================
 *
 * Purpose: Renders a single navigation link in the sidebar.
 * Handles active state styling and collapsed mode layout.
 * =============================================================================
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavLinkProps {
  item: NavItem;
  isCollapsed: boolean;
  onClick?: () => void;
}

export function NavLink({ item, isCollapsed, onClick }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;

  const className = cn(
    buttonVariants({ variant: isActive ? "secondary" : "ghost" }),
    "w-full justify-start",
    isCollapsed ? "h-10 w-10 p-0 items-center justify-center" : "px-3 py-2",
    item.disabled && "opacity-50 cursor-not-allowed"
  );

  const content = (
    <Link href={item.disabled ? "#" : item.href} className={className} onClick={onClick}>
      <Icon className={cn("h-5 w-5", !isCollapsed && "mr-3")} />
      {!isCollapsed && <span>{item.label}</span>}
      
      {!isCollapsed && item.badge && (
        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  );

  if (isCollapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger render={content} />
        <TooltipContent side="right" className="flex items-center gap-4">
          {item.label}
          {item.badge && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
              {item.badge}
            </span>
          )}
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}
