import Link from 'next/link';
import { Eyebrow } from '@/components/ui/Eyebrow';

const OFFERINGS = [
  {
    href: '/education',
    title: 'Education',
    copy: 'Courses that teach distribution, at your pace.',
  },
  {
    href: '/community',
    title: 'Community',
    copy: 'Founders working through the same problems.',
  },
  {
    href: '/events',
    title: 'Events',
    copy: 'Real sessions, not recorded webinars.',
  },
];

export function Offerings() {
  return (
    <div className="px-8 py-16">
      <div className="mx-auto mb-9 max-w-[640px] text-center">
        <Eyebrow className="mb-4 justify-center">Everything here</Eyebrow>
        <h2 className="text-[28px]">Three ways in, pick whichever fits today</h2>
      </div>
      <div className="mx-auto grid max-w-[820px] grid-cols-1 gap-4 min-[901px]:grid-cols-3">
        {OFFERINGS.map((offering) => (
          <Link
            key={offering.href}
            href={offering.href}
            className="block rounded-xl border border-line-soft bg-granite-2 px-[18px] py-[22px] text-left transition duration-150 hover:-translate-y-0.5 hover:border-violet"
          >
            <h4 className="mb-1.5 font-display text-base">{offering.title}</h4>
            <p className="mb-0 text-[12.5px]">{offering.copy}</p>
            <span className="mt-3 block font-mono text-[11px] text-violet">Explore</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
