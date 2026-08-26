import 'server-only';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

/**
 * Fails open when Upstash isn't configured, matching the pattern already
 * used for Sentry/PostHog elsewhere in this codebase: a fresh clone or an
 * environment without the account still runs, just without the protection.
 * Phase 5's "Blocked on user" note in progress.md flags this — real
 * traffic must not go live without UPSTASH_REDIS_REST_URL/TOKEN set.
 */
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

const signInLimiter =
  url && token
    ? new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(5, '5 m'),
        prefix: 'ratelimit:signin',
      })
    : null;

export type RateLimitResult = {
  success: boolean;
  retryAfterSeconds: number;
};

/**
 * Keyed on email + a coarse "anonymous" bucket rather than IP — Server
 * Actions don't expose the caller's IP the way a Route Handler would, and
 * per-email limiting is what actually stops credential-stuffing against
 * one account.
 */
export async function checkSignInRateLimit(email: string): Promise<RateLimitResult> {
  if (!signInLimiter) return { success: true, retryAfterSeconds: 0 };

  const result = await signInLimiter.limit(email.toLowerCase());
  const retryAfterSeconds = result.success
    ? 0
    : Math.ceil((result.reset - Date.now()) / 1000);
  return { success: result.success, retryAfterSeconds };
}
