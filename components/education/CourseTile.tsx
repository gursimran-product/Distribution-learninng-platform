import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';

type CourseTileProps = {
  slug: string;
  title: string;
  description: string;
  status: 'live' | 'coming_soon';
  moduleCount: number;
};

export function CourseTile({
  slug,
  title,
  description,
  status,
  moduleCount,
}: CourseTileProps) {
  if (status === 'coming_soon') {
    return (
      <div
        aria-disabled="true"
        className="cursor-not-allowed rounded-card border border-line-soft bg-granite-2 p-6 opacity-50"
      >
        <h3 className="text-lg font-bold text-ink">{title}</h3>
        <p className="mt-2 text-[13.5px] text-ink-dim">{description}</p>
        <Badge variant="coming-soon" className="mt-4">
          Coming soon
        </Badge>
      </div>
    );
  }

  return (
    <Link
      href={`/education/${slug}`}
      className="block rounded-card border border-line-soft bg-granite-2 p-6 transition-colors duration-150 hover:border-violet"
    >
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 text-[13.5px] text-ink-dim">{description}</p>
      <div className="mt-4 font-mono text-xs text-violet">
        {moduleCount} modules, first one free
      </div>
    </Link>
  );
}
