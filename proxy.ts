import { NextResponse, type NextRequest } from 'next/server';

/**
 * Next 16 renamed the `middleware` file convention to `proxy`.
 *
 * Phase 0: security headers only.
 *
 * Two later phases extend this file, and both are load-bearing:
 *   Phase 5 - Supabase session cookie refresh (ARCHITECTURE.md 5.4)
 *   Phase 8 - full CSP with nonces (ARCHITECTURE.md 10.1)
 *
 * Referrer-Policy MUST stay `strict-origin-when-cross-origin`. Setting it to
 * `no-referrer` strips the Origin that YouTube checks and breaks every inline
 * video embed. See ARCHITECTURE.md 8.2.
 */
const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'X-DNS-Prefetch-Control': 'on',
};

export function proxy(_request: NextRequest) {
  const response = NextResponse.next();

  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(header, value);
  }

  return response;
}

export const config = {
  matcher: [
    // Everything except Next internals and static assets.
    '/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?)$).*)',
  ],
};
