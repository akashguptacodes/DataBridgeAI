/**
 * =============================================================================
 * DataBridgeAI — Multi-Tenant Middleware
 * =============================================================================
 *
 * Purpose: Next.js Edge Middleware for multi-tenant subdomain routing.
 * Intercepts all requests to detect the current tenant based on the hostname.
 *
 * How it works:
 *   1. Reads the `Host` header (e.g., "acme-corp.databridgeai.com")
 *   2. Extracts the subdomain slug ("acme-corp")
 *   3. Ignores root domain ("databridgeai.com") and common subdomains ("www")
 *   4. Injects the slug into a custom request header (`x-tenant-slug`)
 *
 * Why this is here:
 *   Allows Server Components and API Routes to instantly know the tenant
 *   without having to parse the URL themselves. Does NOT connect to DB.
 * =============================================================================
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  // Match all paths except static files, images, and Next.js internals
  matcher: [
    "/((?!api/|_next/|_static/|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)",
  ],
};

export function middleware(request: NextRequest) {
  // 1. Get hostname from headers
  const hostname = request.headers.get("host") || "";

  // 2. Define domains to ignore (root domain, dev localhost)
  const rootDomain = process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL).host
    : "localhost:3000";
    
  const isLocalhost = hostname.includes("localhost");
  const isRootDomain = hostname === rootDomain || hostname === `www.${rootDomain}`;

  // 3. Extract tenant slug
  let tenantSlug = null;
  
  if (!isLocalhost && !isRootDomain) {
    // e.g., "acme.databridgeai.com" -> ["acme", "databridgeai", "com"]
    const parts = hostname.split(".");
    if (parts.length >= 3) {
      tenantSlug = parts[0]; // "acme"
    }
  }

  // 4. Create modified request headers
  const requestHeaders = new Headers(request.headers);
  
  if (tenantSlug) {
    requestHeaders.set("x-tenant-slug", tenantSlug);
  }

  // 5. Forward request with injected header
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}
