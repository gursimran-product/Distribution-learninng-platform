'use client';

import { createBrowserClient } from '@supabase/ssr';
import { publicEnv } from '@/lib/env.public';
import type { Database } from '@/lib/types/database';

/**
 * Browser client for Client Components. Safe to call per-render — it does
 * not hold a session singleton across users the way a server-side module
 * scope would.
 */
export function createClient() {
  const env = publicEnv();
  return createBrowserClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
