'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { buttonClasses } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';

type ResumeTarget = {
  courseSlug: string;
  moduleSeq: string;
  resourceId: string;
  resourceTitle: string;
};

/**
 * Home page stays static (ARCHITECTURE.md §7.1), so this queries the
 * browser Supabase client directly rather than a Server Component fetch —
 * RLS still scopes resource_progress to the signed-in user regardless of
 * which client (anon-keyed) makes the request. Mirrors
 * lib/queries/progress.ts's getResumeTarget(), duplicated because that
 * version is server-only (reads cookies via next/headers).
 */
export function FlagshipResumeCard() {
  const { user } = useAuth();
  const [target, setTarget] = useState<ResumeTarget | null>(null);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const { data: progressRow } = await supabase
        .from('resource_progress')
        .select('resource_id')
        .eq('status', 'in_progress')
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!progressRow || cancelled) return;

      const { data: resource } = await supabase
        .from('resources')
        .select('title, module_id')
        .eq('id', progressRow.resource_id)
        .single();
      if (!resource || cancelled) return;

      const { data: moduleRow } = await supabase
        .from('modules')
        .select('seq, course_id')
        .eq('id', resource.module_id)
        .single();
      if (!moduleRow || cancelled) return;

      const { data: course } = await supabase
        .from('courses')
        .select('slug')
        .eq('id', moduleRow.course_id)
        .single();
      if (!course || cancelled) return;

      setTarget({
        courseSlug: course.slug,
        moduleSeq: moduleRow.seq,
        resourceId: progressRow.resource_id,
        resourceTitle: resource.title,
      });
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user || !target) return null;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-line-soft bg-granite p-[18px]">
      <div className="min-w-0">
        <span className="block font-mono text-[10.5px] tracking-[0.08em] text-green uppercase">
          Resume where you left off
        </span>
        <span className="block text-[13.5px] font-bold text-ink">
          {target.resourceTitle}
        </span>
      </div>
      <Link
        href={`/education/${target.courseSlug}?m=${target.moduleSeq}&r=${target.resourceId}`}
        className={buttonClasses('outline')}
      >
        Continue
      </Link>
    </div>
  );
}
