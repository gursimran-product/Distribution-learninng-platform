import { config } from 'dotenv';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/lib/types/database';

config({ path: '.env.local' });

/**
 * Exercises the RLS policies in supabase/migrations/0003_rls.sql against a
 * live Supabase project. Requires the database to already be migrated and
 * seeded (`pnpm seed`). Skips entirely if the required env vars are
 * missing, so `pnpm test` stays runnable without live credentials —
 * ARCHITECTURE.md §5.2 is what's actually authoritative; this just proves
 * it.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const canRun = Boolean(url && anonKey && serviceRoleKey);
const describeIfLive = canRun ? describe : describe.skip;

describeIfLive('RLS: resources_gated_read (the gate)', () => {
  let admin: SupabaseClient<Database>;
  let anon: SupabaseClient<Database>;

  beforeAll(() => {
    admin = createClient<Database>(url!, serviceRoleKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    anon = createClient<Database>(url!, anonKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  });

  it('returns only module 01 resources for an anonymous client', async () => {
    const { data: modules } = await admin
      .from('modules')
      .select('id, seq, is_free')
      .eq('is_free', true);
    expect(modules).toHaveLength(1);
    expect(modules?.[0]?.seq).toBe('01');

    const { data: resources, error } = await anon.from('resources').select('module_id');
    expect(error).toBeNull();
    expect(resources).not.toHaveLength(0);

    const freeModuleId = modules![0]!.id;
    for (const row of resources ?? []) {
      expect(row.module_id).toBe(freeModuleId);
    }
  });

  it('returns resources for all 12 modules to an authenticated client', async () => {
    const email = `rls-test-${crypto.randomUUID()}@example.com`;
    const password = 'a-very-strong-password-123';

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    expect(createError).toBeNull();

    const authed = createClient<Database>(url!, anonKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error: signInError } = await authed.auth.signInWithPassword({
      email,
      password,
    });
    expect(signInError).toBeNull();

    try {
      const { data: resources, error } = await authed
        .from('resources')
        .select('module_id');
      expect(error).toBeNull();

      const { data: modules } = await admin.from('modules').select('id');
      const distinctModuleIds = new Set((resources ?? []).map((r) => r.module_id));
      expect(distinctModuleIds.size).toBe(modules?.length ?? 0);
    } finally {
      await admin.auth.admin.deleteUser(created.user!.id);
    }
  });
});

describeIfLive('RLS: progress_self_all', () => {
  let admin: SupabaseClient<Database>;

  beforeAll(() => {
    admin = createClient<Database>(url!, serviceRoleKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  });

  it('prevents user A from reading or writing user B rows', async () => {
    const password = 'a-very-strong-password-123';

    async function makeUser(label: string) {
      const email = `rls-${label}-${crypto.randomUUID()}@example.com`;
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      expect(error).toBeNull();
      const client = createClient<Database>(url!, anonKey!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error: signInError } = await client.auth.signInWithPassword({
        email,
        password,
      });
      expect(signInError).toBeNull();
      return { id: data.user!.id, client };
    }

    const userA = await makeUser('a');
    const userB = await makeUser('b');

    try {
      const { data: resource } = await admin
        .from('resources')
        .select('id')
        .limit(1)
        .single();
      expect(resource).not.toBeNull();

      const { error: insertError } = await userB.client
        .from('resource_progress')
        .insert({ user_id: userA.id, resource_id: resource!.id, status: 'completed' });
      expect(insertError).not.toBeNull();

      await admin
        .from('resource_progress')
        .upsert({ user_id: userA.id, resource_id: resource!.id, status: 'in_progress' });

      const { data: leaked } = await userB.client
        .from('resource_progress')
        .select('*')
        .eq('user_id', userA.id);
      expect(leaked).toHaveLength(0);
    } finally {
      await admin.auth.admin.deleteUser(userA.id);
      await admin.auth.admin.deleteUser(userB.id);
    }
  });
});
