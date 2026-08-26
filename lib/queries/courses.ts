import 'server-only';
import { createClient } from '@/lib/supabase/server';

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: 'live' | 'coming_soon';
};

export async function getCourses(): Promise<CourseSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('courses')
    .select('id, slug, title, description, status')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getCourseBySlug(slug: string): Promise<CourseSummary | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('courses')
    .select('id, slug, title, description, status')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  return data;
}
