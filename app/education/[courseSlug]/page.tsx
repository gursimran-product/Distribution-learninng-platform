import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Eyebrow } from '@/components/ui/Eyebrow';
import {
  ModuleAccordion,
  type ModuleAccordionEntry,
} from '@/components/education/ModuleAccordion';
import { ResumeCard } from '@/components/education/ResumeCard';
import { getCourseBySlug } from '@/lib/queries/courses';
import { getModulesForCourse } from '@/lib/queries/modules';
import { getResourcesForModules } from '@/lib/queries/resources';
import { getResourceProgress, getResumeTarget } from '@/lib/queries/progress';
import { canViewModuleResources } from '@/lib/access';
import { createClient } from '@/lib/supabase/server';

type PageProps = {
  params: Promise<{ courseSlug: string }>;
};

async function loadCourse(courseSlug: string) {
  const course = await getCourseBySlug(courseSlug);
  if (!course || course.status !== 'live') return null;
  return course;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { courseSlug } = await params;
  const course = await loadCourse(courseSlug);
  if (!course) return {};

  return {
    title: `${course.title} — ScAile`,
    description: course.description,
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { courseSlug } = await params;
  const course = await loadCourse(courseSlug);
  if (!course) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAuthenticated = user !== null;

  const modules = await getModulesForCourse(course.id);
  const resourcesByModule = await getResourcesForModules(modules.map((m) => m.id));

  const allResourceIds = [...resourcesByModule.values()].flatMap((rows) =>
    rows.map((r) => r.id),
  );
  const [progressByResource, resumeTarget] = await Promise.all([
    getResourceProgress(allResourceIds),
    getResumeTarget(),
  ]);

  const moduleEntries: ModuleAccordionEntry[] = modules.map((module) => {
    const unlocked = canViewModuleResources(module, isAuthenticated);
    return {
      id: module.id,
      seq: module.seq,
      name: module.name,
      unlocked,
      // Defense in depth (ARCHITECTURE.md §5.3): resources only ever come
      // from what resources_gated_read actually returned for this module,
      // never from `unlocked` alone — a bug in canViewModuleResources can't
      // leak content that RLS never sent in the first place.
      resources: unlocked
        ? (resourcesByModule.get(module.id) ?? []).map((resource) => ({
            ...resource,
            progressStatus: progressByResource.get(resource.id) ?? 'not_started',
          }))
        : [],
    };
  });

  const coursePath = `/education/${course.slug}`;

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[820px]">
        <Link
          href="/education"
          className="text-[13.5px] font-bold text-ink-dim hover:text-ink"
        >
          ← Back to courses
        </Link>

        <div className="mx-auto mt-6 max-w-[640px] text-center">
          <Eyebrow className="justify-center">Course</Eyebrow>
          <h1 className="mt-4 text-[28px]">{course.title}</h1>
          <p className="mt-3 text-ink-dim">{course.description}</p>
        </div>

        <div className="mt-10">
          {resumeTarget && resumeTarget.courseSlug === course.slug && (
            <ResumeCard target={resumeTarget} />
          )}

          <Suspense fallback={null}>
            <ModuleAccordion modules={moduleEntries} coursePath={coursePath} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
