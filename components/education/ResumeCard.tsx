import Link from 'next/link';
import { buttonClasses } from '@/components/ui/Button';
import type { ResumeTarget } from '@/lib/queries/progress';

type ResumeCardProps = {
  target: ResumeTarget;
};

export function ResumeCard({ target }: ResumeCardProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line-soft bg-granite-2 p-5">
      <div className="min-w-0">
        <span className="block font-mono text-[10.5px] tracking-[0.08em] text-green uppercase">
          Resume where you left off
        </span>
        <span className="block text-[14px] font-bold text-ink">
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
