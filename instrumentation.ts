import * as Sentry from '@sentry/nextjs';

/**
 * Server and edge runtime error tracking.
 *
 * Sentry is optional infrastructure: with no SENTRY_DSN set, `init` is skipped
 * entirely and the app runs unchanged. That keeps a fresh clone working with
 * no accounts, and keeps preview deployments from polluting production issues.
 */
export function register() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? 'development',
    tracesSampleRate: process.env.VERCEL_ENV === 'production' ? 0.1 : 1.0,
    // Never ship request bodies or headers that could contain credentials.
    sendDefaultPii: false,
  });
}

export const onRequestError = Sentry.captureRequestError;
