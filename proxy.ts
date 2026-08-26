import { type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/middleware';

/**
 * Next 16 renamed the `middleware` file convention to `proxy`.
 *
 * Phase 0: security headers only.
 * Phase 5: Supabase session cookie refresh (ARCHITECTURE.md 5.4).
 * Phase 6: CSP frame-src/script-src for the YouTube IFrame Player API.
 *
 * One later phase still extends this file, and it is load-bearing:
 *   Phase 8 - tighten this CSP with nonces, drop 'unsafe-inline'/'unsafe-eval'
 *             (ARCHITECTURE.md 10.1)
 *
 * Referrer-Policy MUST stay `strict-origin-when-cross-origin`. Setting it to
 * `no-referrer` strips the Origin that YouTube checks and breaks every inline
 * video embed. See ARCHITECTURE.md 8.2.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // 'unsafe-inline'/'unsafe-eval' are a deliberate placeholder — Phase 8
  // replaces these with a per-request nonce.
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co",
  'frame-src https://www.youtube-nocookie.com https://www.youtube.com',
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'X-DNS-Prefetch-Control': 'on',
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
};

export async function proxy(request: NextRequest) {
  const { supabase, response } = createClient(request);

  // Calling getUser() (not getSession()) forces a round trip to Supabase
  // Auth that validates and, if needed, refreshes the token — this is what
  // actually keeps a session alive past its access-token expiry.
  await supabase.auth.getUser();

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
