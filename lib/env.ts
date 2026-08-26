import 'server-only';
import { z } from 'zod';

/**
 * Server-only environment. Importing this file from a Client Component is a
 * build error, enforced by the `server-only` package. Nothing in here may ever
 * carry a NEXT_PUBLIC_ prefix. See ARCHITECTURE.md 10.1.
 *
 * Validation is lazy: a fresh clone with no secrets can still run
 * `pnpm build`, but any code path that actually reads a variable fails loudly
 * with the full list of what is missing.
 */
// .env.example / .env.local list optional keys with no value, which is ""
// at runtime, not absent — z.optional() only tolerates undefined, so
// without this an unset optional var fails validation.
const optionalSentryDsn = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().url().optional(),
);

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  SENTRY_DSN: optionalSentryDsn,
  UPSTASH_REDIS_REST_URL: z.string().url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
});

type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = Object.keys(z.flattenError(parsed.error).fieldErrors).join(', ');
    throw new Error(
      `Invalid or missing server environment variables: ${missing}. ` +
        `Copy .env.example to .env.local and fill them in.`,
    );
  }

  cached = parsed.data;
  return cached;
}
