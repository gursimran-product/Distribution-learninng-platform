import Link from 'next/link';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { buttonClasses } from '@/components/ui/Button';
import { FlagshipResumeCard } from '@/components/marketing/FlagshipResumeCard';

const PHASES = [
  {
    label: 'Phase one',
    copy: 'Figure out where your audience actually is, and what to say to them.',
  },
  {
    label: 'Phase two',
    copy: 'Pick realistic channels and make them work before adding more.',
  },
  {
    label: 'Phase three',
    copy: 'Turn attention into a real first sale, then a repeatable one.',
  },
];

const STATS = [
  { num: '12', lbl: 'Modules' },
  { num: '3', lbl: 'Phases, start to finish' },
  { num: 'Free', lbl: 'First module, no signup' },
];

export function FlagshipCourse() {
  return (
    <div className="mx-auto max-w-[820px] rounded-card border border-line-soft bg-granite-2 p-9">
      <Eyebrow className="mb-4">Start here, the flagship course</Eyebrow>
      <h2 className="text-[28px]">
        Distribution fundamentals: the full path from idea to first sale
      </h2>
      <p>
        If you have never distributed a product before, the hard part is not motivation,
        it is not knowing what to do first, second, or third. This course is that order,
        laid out plainly.
      </p>

      <div className="my-6 grid grid-cols-1 gap-4 min-[901px]:grid-cols-3">
        {PHASES.map((phase) => (
          <div
            key={phase.label}
            className="rounded-[10px] border border-line-soft bg-granite p-[18px]"
          >
            <span className="mb-2 block font-mono text-xs text-pink">{phase.label}</span>
            {phase.copy}
          </div>
        ))}
      </div>

      <div className="my-[22px] flex flex-wrap gap-[30px]">
        {STATS.map((stat) => (
          <div key={stat.lbl}>
            <div className="font-display text-[22px] font-bold text-ink">{stat.num}</div>
            <div className="text-[11.5px] text-ink-faint">{stat.lbl}</div>
          </div>
        ))}
      </div>

      <Link
        href="/education/distribution-fundamentals"
        className={buttonClasses('primary')}
      >
        See the full course
      </Link>

      <FlagshipResumeCard />
    </div>
  );
}
