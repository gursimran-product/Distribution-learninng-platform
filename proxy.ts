import { type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/middleware';

/**
 * Next 16 renamed the `middleware` file convention to `proxy`.
 *
 * Phase 0: security headers only.
 * Phase 5: Supabase session cookie refresh (ARCHITECTURE.md 5.4).
 * Phase 6: CSP frame-src/script-src for the YouTube IFrame Player API.
 * Phase 8: nonce-based script-src on the dynamically-rendered routes.
 *
 * Referrer-Policy MUST stay `strict-origin-when-cross-origin`. Setting it to
 * `no-referrer` strips the Origin that YouTube checks and breaks every inline
 * video embed. See ARCHITECTURE.md 8.2.
 *
 * Nonces require dynamic rendering (Next.js can only inject a nonce into its
 * own hydration scripts during SSR, never into HTML generated at build time),
 * so they're scoped to the routes that actually carry user/session data and
 * are already server-rendered per request: /account and /education. The
 * static marketing routes (/, /community, /events, ...) keep the placeholder
 * 'unsafe-inline'/'unsafe-eval' script-src rather than losing static
 * generation — ARCHITECTURE.md 10.2's Lighthouse budget for `/` depends on it
 * staying statically generated.
 *
 * style-src keeps 'unsafe-inline' everywhere regardless: several components
 * (ModuleProgressBar, Hero, Avatar, opengraph-image) set the `style` attribute
 * directly for dynamic values, and CSP nonces only cover <style>/<script>
 * elements, never the style="" attribute — there is no nonce alternative here
 * short of refactoring those to CSS custom properties.
 */
const NONCE_SCOPED_PATHS = ['/account', '/education'];

function buildCsp(nonce: string, isDev: boolean, scoped: boolean): string {
  const scriptSrc = scoped
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://*.supabase.co",
    'frame-src https://www.youtube-nocookie.com https://www.youtube.com',
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');
}

const STATIC_SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'X-DNS-Prefetch-Control': 'on',
};

export async function proxy(request: NextRequest) {
  const scoped = NONCE_SCOPED_PATHS.some(
    (path) =>
      request.nextUrl.pathname === path ||
      request.nextUrl.pathname.startsWith(`${path}/`),
  );
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const isDev = process.env.NODE_ENV === 'development';
  const csp = buildCsp(nonce, isDev, scoped);

  // Set on the request headers (not just the response) so Next's render step
  // — which reads the incoming request, not the outgoing response — can
  // parse the CSP header and extract the nonce for its own hydration
  // scripts. See the "How nonces work in Next.js" section of the CSP guide.
  request.headers.set('Content-Security-Policy', csp);
  if (scoped) {
    request.headers.set('x-nonce', nonce);
  }

  const { supabase, response } = createClient(request);

  // Calling getUser() (not getSession()) forces a round trip to Supabase
  // Auth that validates and, if needed, refreshes the token — this is what
  // actually keeps a session alive past its access-token expiry.
  await supabase.auth.getUser();

  response.headers.set('Content-Security-Policy', csp);
  for (const [header, value] of Object.entries(STATIC_SECURITY_HEADERS)) {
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
