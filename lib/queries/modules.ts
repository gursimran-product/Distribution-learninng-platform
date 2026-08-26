import 'server-only';
import { createClient } from '@/lib/supabase/server';

export type ModuleSummary = {
  id: string;
  seq: string;
  sortOrder: number;
  name: string;
  isFree: boolean;
};

export async function getModulesForCourse(courseId: string): Promise<ModuleSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('modules')
    .select('id, seq, sort_order, name, is_free')
    .eq('course_id', courseId)
    .order('sort_order', { ascending: true });

  if (error) throw error;

  return (data ?? []).map((m) => ({
    id: m.id,
    seq: m.seq,
    sortOrder: m.sort_order,
    name: m.name,
    isFree: m.is_free,
  }));
}

/**
 * Module titles/sequence are public (ARCHITECTURE.md §5.1), but resource
 * counts require reading resources — which RLS gates. Counting only the
 * caller's own course's modules keeps this a single small query rather than
 * something that needs the service-role key.
 */
export async function getModuleCounts(
  courseIds: string[],
): Promise<Record<string, number>> {
  if (courseIds.length === 0) return {};

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('modules')
    .select('course_id')
    .in('course_id', courseIds);

  if (error) throw error;

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.course_id] = (counts[row.course_id] ?? 0) + 1;
  }
  return counts;
}
