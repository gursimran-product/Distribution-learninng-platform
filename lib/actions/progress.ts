'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export type ProgressActionResult = { ok: true } | { ok: false; message: string };

const resourceIdSchema = z.string().uuid();

/**
 * Upserts a resource_progress row for the current session's user. Reads
 * the user server-side rather than trusting a client-supplied ID — RLS
 * (progress_self_all) would reject a mismatched write anyway, but this
 * fails with a clear message instead of a opaque RLS error.
 */
export async function markResourceComplete(
  resourceId: string,
  status: 'in_progress' | 'completed',
  coursePath?: string,
): Promise<ProgressActionResult> {
  const parsed = resourceIdSchema.safeParse(resourceId);
  if (!parsed.success) return { ok: false, message: 'Invalid resource.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: 'Sign in to save progress.' };

  const { error } = await supabase.from('resource_progress').upsert(
    {
      user_id: user.id,
      resource_id: parsed.data,
      status,
      completed_at: status === 'completed' ? new Date().toISOString() : null,
    },
    { onConflict: 'user_id,resource_id' },
  );

  if (error) return { ok: false, message: error.message };
  if (coursePath) revalidatePath(coursePath);
  return { ok: true };
}

/**
 * Deletes the progress row entirely. progress_status has no "not started"
 * value — absence of a row is what "not started" means (see
 * module_progress_v in supabase/migrations/0002_identity_progress.sql).
 */
export async function markResourceIncomplete(
  resourceId: string,
  coursePath?: string,
): Promise<ProgressActionResult> {
  const parsed = resourceIdSchema.safeParse(resourceId);
  if (!parsed.success) return { ok: false, message: 'Invalid resource.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: 'Sign in to save progress.' };

  const { error } = await supabase
    .from('resource_progress')
    .delete()
    .eq('user_id', user.id)
    .eq('resource_id', parsed.data);

  if (error) return { ok: false, message: error.message };
  if (coursePath) revalidatePath(coursePath);
  return { ok: true };
}
