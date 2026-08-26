import { z } from 'zod';

/**
 * Public environment. Safe to import anywhere, including Client Components.
 * Every key MUST be referenced as a full literal `process.env.NEXT_PUBLIC_X`
 * so Next.js can statically inline it into the client bundle — destructuring
 * or dynamic access silently yields undefined in the browser.
 */
function optional(schema: z.ZodString) {
  // .env.example / .env.local list optional keys with no value, which is
  // "" at runtime, not absent — z.optional() only tolerates undefined, so
  // without this every unset optional var fails validation.
  return z.preprocess((value) => (value === '' ? undefined : value), schema.optional());
}

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_POSTHOG_KEY: optional(z.string().min(1)),
  NEXT_PUBLIC_POSTHOG_HOST: optional(z.string().url()),
  NEXT_PUBLIC_SENTRY_DSN: optional(z.string().url()),
});

type PublicEnv = z.infer<typeof publicSchema>;

let cached: PublicEnv | undefined;

export function publicEnv(): PublicEnv {
  if (cached) return cached;

  const parsed = publicSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  });

  if (!parsed.success) {
    const missing = Object.keys(z.flattenError(parsed.error).fieldErrors).join(', ');
    throw new Error(
      `Invalid or missing public environment variables: ${missing}. ` +
        `Copy .env.example to .env.local and fill them in.`,
    );
  }

  cached = parsed.data;
  return cached;
}
