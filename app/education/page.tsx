import type { Metadata } from 'next';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { CourseTile } from '@/components/education/CourseTile';
import { getCourses } from '@/lib/queries/courses';
import { getModuleCounts } from '@/lib/queries/modules';

export const metadata: Metadata = {
  title: 'Education — ScAile',
  description:
    'Two courses to start with: Distribution fundamentals, free first module, and AI for distribution, coming soon.',
};

export default async function EducationPage() {
  const courses = await getCourses();
  const moduleCounts = await getModuleCounts(courses.map((c) => c.id));

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[720px] text-center">
        <Eyebrow className="justify-center">Education</Eyebrow>
        <h1 className="mt-4 text-[28px]">Two courses to start with</h1>
        <p className="mt-3 text-ink-dim">
          The fundamentals of distribution, and how to apply AI to it. The first module of
          Distribution fundamentals is free, no signup needed.
        </p>
      </div>
      <div className="mx-auto mt-10 grid max-w-[820px] grid-cols-1 gap-5 min-[901px]:grid-cols-2">
        {courses.map((course) => (
          <CourseTile
            key={course.slug}
            {...course}
            moduleCount={moduleCounts[course.id] ?? 0}
          />
        ))}
      </div>
    </main>
  );
}
