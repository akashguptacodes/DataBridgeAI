import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const hostname = req.headers.get('host') || '';

  // 1. If accessing via localhost directly on port 3002 without a subdomain slug
  if (hostname === 'localhost:3002' || hostname === '127.0.0.1:3002') {
    // Rewrite to a special error page
    return NextResponse.rewrite(new URL('/missing-tenant', req.url));
  }

  // 2. Allow all other subdomain requests to proceed normally
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
