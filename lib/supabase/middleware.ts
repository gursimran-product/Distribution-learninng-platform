import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { publicEnv } from '@/lib/env.public';
import type { Database } from '@/lib/types/database';

/**
 * Request-scoped client for `proxy.ts`. Reads/writes cookies on the
 * NextRequest/NextResponse pair so `supabase.auth.getUser()` can refresh the
 * session token on every request. Wired into `proxy.ts` in Phase 5 —
 * ARCHITECTURE.md §5.4 and the comment at the top of `proxy.ts` explain why
 * it isn't called there yet.
 */
export function createClient(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = publicEnv();

  const supabase = createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  return { supabase, response };
}
