import 'server-only';
import { createClient } from '@/lib/supabase/server';

export type ResourceRow = {
  id: string;
  moduleId: string;
  sortOrder: number;
  kind: 'video' | 'search';
  title: string;
  topics: string[];
  priority: 'core' | 'supporting';
  youtubeId: string | null;
  searchQuery: string | null;
};

/**
 * Queries broadly across every module ID passed in — RLS
 * (resources_gated_read) is what actually decides which rows come back for
 * an anonymous caller. This is layer 1 of ARCHITECTURE.md §5.3: the query
 * only ever contains resources the caller was allowed to read, so a caller
 * of this function can render exactly what it returns with no additional
 * filtering and still pass the leak test.
 */
export async function getResourcesForModules(
  moduleIds: string[],
): Promise<Map<string, ResourceRow[]>> {
  const byModule = new Map<string, ResourceRow[]>();
  if (moduleIds.length === 0) return byModule;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('resources')
    .select(
      'id, module_id, sort_order, kind, title, topics, priority, youtube_id, search_query',
    )
    .in('module_id', moduleIds)
    .order('sort_order', { ascending: true });

  if (error) throw error;

  for (const row of data ?? []) {
    const list = byModule.get(row.module_id) ?? [];
    list.push({
      id: row.id,
      moduleId: row.module_id,
      sortOrder: row.sort_order,
      kind: row.kind,
      title: row.title,
      topics: row.topics,
      priority: row.priority,
      youtubeId: row.youtube_id,
      searchQuery: row.search_query,
    });
    byModule.set(row.module_id, list);
  }

  return byModule;
}
