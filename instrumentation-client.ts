import * as Sentry from '@sentry/nextjs';

/**
 * Browser error tracking. No-op without a DSN. See instrumentation.ts.
 *
 * NEXT_PUBLIC_SENTRY_DSN is intentionally a *separate*, public variable: the
 * browser cannot read the server-only SENTRY_DSN, and a Sentry DSN is safe to
 * expose by design (it is an ingest endpoint, not a credential).
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? 'development',
    tracesSampleRate: 0.1,
    sendDefaultPii: false,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
