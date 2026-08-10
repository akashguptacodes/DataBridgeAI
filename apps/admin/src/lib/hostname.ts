export function resolveHostname(hostname: string) {
  // Strip port if present
  const host = hostname.replace(/:\d+$/, '');

  // 1. Localhost Public Landing Page
  if (host === 'localhost' || host === '127.0.0.1') {
    return { type: 'PUBLIC', tenantSlug: null };
  }

  // 2. Admin Portal
  if (host === 'admin.localhost' || host.startsWith('admin.')) {
    return { type: 'ADMIN', tenantSlug: null };
  }

  // 3. Tenant Portal
  // Example: client1.localhost -> client1
  // Example: acme.example.com -> acme
  const parts = host.split('.');
  if (parts.length >= 2) {
    return { type: 'TENANT', tenantSlug: parts[0] };
  }

  // Fallback to public if something is weird
  return { type: 'PUBLIC', tenantSlug: null };
}
