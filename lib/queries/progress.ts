import 'server-only';
import { createClient } from '@/lib/supabase/server';

export type ResourceProgressStatus = 'in_progress' | 'completed';

/** Empty map for anonymous callers — resource_progress is RLS-scoped to
 * `auth.uid() = user_id`, so an anonymous query would return nothing
 * anyway; short-circuiting avoids the round trip. */
export async function getResourceProgress(
  resourceIds: string[],
): Promise<Map<string, ResourceProgressStatus>> {
  const byResource = new Map<string, ResourceProgressStatus>();
  if (resourceIds.length === 0) return byResource;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return byResource;

  const { data, error } = await supabase
    .from('resource_progress')
    .select('resource_id, status')
    .in('resource_id', resourceIds);

  if (error) throw error;

  for (const row of data ?? []) {
    byResource.set(row.resource_id, row.status);
  }
  return byResource;
}

export type ModuleProgress = {
  totalResources: number;
  completedResources: number;
};

export async function getModuleProgress(
  moduleIds: string[],
): Promise<Map<string, ModuleProgress>> {
  const byModule = new Map<string, ModuleProgress>();
  if (moduleIds.length === 0) return byModule;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return byModule;

  const { data, error } = await supabase
    .from('module_progress_v')
    .select('module_id, total_resources, completed_resources')
    .in('module_id', moduleIds);

  if (error) throw error;

  for (const row of data ?? []) {
    if (!row.module_id) continue;
    byModule.set(row.module_id, {
      totalResources: row.total_resources ?? 0,
      completedResources: row.completed_resources ?? 0,
    });
  }
  return byModule;
}

export type ResumeTarget = {
  courseSlug: string;
  moduleSeq: string;
  resourceId: string;
  resourceTitle: string;
};

/**
 * The most recently started, not-yet-completed resource — "resume where
 * you left off" (IMPLEMENTATION_PLAN.md Phase 6). Only ever the caller's
 * own rows: resource_progress is RLS-scoped to auth.uid() = user_id.
 * Written as sequential single-table lookups rather than a PostgREST
 * embed — lib/types/database.ts is hand-written with empty Relationships,
 * so embeds don't type-check cleanly here.
 */
export async function getResumeTarget(): Promise<ResumeTarget | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: progressRow, error: progressError } = await supabase
    .from('resource_progress')
    .select('resource_id')
    .eq('status', 'in_progress')
    .order('started_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (progressError) throw progressError;
  if (!progressRow) return null;

  const { data: resource, error: resourceError } = await supabase
    .from('resources')
    .select('title, module_id')
    .eq('id', progressRow.resource_id)
    .single();
  if (resourceError) throw resourceError;

  const { data: moduleRow, error: moduleError } = await supabase
    .from('modules')
    .select('seq, course_id')
    .eq('id', resource.module_id)
    .single();
  if (moduleError) throw moduleError;

  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('slug')
    .eq('id', moduleRow.course_id)
    .single();
  if (courseError) throw courseError;

  return {
    courseSlug: course.slug,
    moduleSeq: moduleRow.seq,
    resourceId: progressRow.resource_id,
    resourceTitle: resource.title,
  };
}
