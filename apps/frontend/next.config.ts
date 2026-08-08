/**
 * =============================================================================
 * DataBridgeAI — Next.js Configuration
 * =============================================================================
 *
 * Purpose: Configures the Next.js 15 framework for the DataBridgeAI frontend.
 *
 * Key Settings:
 *   - React Strict Mode enabled for development safety
 *   - Future: subdomain-based multi-tenant routing
 *   - Future: API rewrites to backend service
 *   - Future: image optimization domains
 * =============================================================================
 */

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * React Strict Mode — catches common React issues during development.
   * Renders components twice in dev mode to detect side effects.
   */
  reactStrictMode: true,

  /**
   * Future: Rewrites to proxy API requests to the backend service.
   * Uncomment when the backend is ready.
   */
  // async rewrites() {
  //   return [
  //     {
  //       source: "/api/:path*",
  //       destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`,
  //     },
  //   ];
  // },
};

export default nextConfig;
