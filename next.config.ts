import { withSentryConfig } from '@sentry/nextjs';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Fail the production build on type errors rather than shipping them.
  // Next 16 removed the built-in ESLint build step; linting runs as its own
  // CI stage (`pnpm lint`) and as a merge blocker.
  typescript: { ignoreBuildErrors: false },

  // Do not leak the framework version in response headers.
  poweredByHeader: false,
};

/**
 * Sentry's build plugin uploads source maps, which needs all three of
 * SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT. When any is missing the
 * plugin is skipped entirely, so a fresh clone with no Sentry account builds
 * identically and without warnings.
 *
 * Runtime error capture is separate and lives in instrumentation.ts; it keys
 * off SENTRY_DSN and is likewise a no-op when unset.
 */
const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN;
const sentryOrg = process.env.SENTRY_ORG;
const sentryProject = process.env.SENTRY_PROJECT;

const config: NextConfig =
  sentryAuthToken && sentryOrg && sentryProject
    ? withSentryConfig(nextConfig, {
        org: sentryOrg,
        project: sentryProject,
        silent: true,
        // Strip source maps from the client bundle after upload so stack
        // traces resolve in Sentry without exposing source publicly.
        sourcemaps: { deleteSourcemapsAfterUpload: true },
        disableLogger: true,
      })
    : nextConfig;

export default config;
