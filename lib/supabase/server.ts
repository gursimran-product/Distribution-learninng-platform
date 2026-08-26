import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { publicEnv } from '@/lib/env.public';
import type { Database } from '@/lib/types/database';

/**
 * Request-scoped Server Component / Server Action client. Never cache or
 * hoist the return value to module scope — that would leak one user's
 * session into another's request. See ARCHITECTURE.md §5.4.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const env = publicEnv();

  return createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component with no request to mutate;
          // middleware refreshes the session on the next request instead.
        }
      },
    },
  });
}
