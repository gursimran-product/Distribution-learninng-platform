import { Eyebrow } from '@/components/ui/Eyebrow';
import { Avatar } from '@/components/ui/Avatar';

const TESTIMONIALS = [
  {
    quote: 'The course finally gave outreach an order instead of a hundred open tabs.',
    initial: 'P',
    name: 'Priya',
    role: 'Scheduling tool for tutors',
  },
  {
    quote: 'I understood which channel to bet on instead of guessing every week.',
    initial: 'M',
    name: 'Marcus',
    role: 'Analytics dashboard for indie hackers',
  },
  {
    quote: 'Having the videos in one sequence beat piecing it together from YouTube.',
    initial: 'W',
    name: 'Wei',
    role: 'Onboarding tool for SaaS teams',
  },
];

export function Testimonials() {
  return (
    <div className="px-8 py-16">
      <div className="mx-auto mb-9 max-w-[640px] text-center">
        <Eyebrow className="mb-4 justify-center">From founders here</Eyebrow>
        <h2 className="text-[28px]">What people are saying</h2>
      </div>
      <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-[18px] min-[901px]:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <div
            key={testimonial.name}
            className="rounded-xl border border-line-soft bg-granite-2 p-[22px]"
          >
            <p className="mb-3.5 font-display text-[15.5px] text-ink italic">
              &ldquo;{testimonial.quote}&rdquo;
            </p>
            <div className="flex items-center gap-2.5">
              <Avatar initials={testimonial.initial} variant="other" />
              <div>
                <div className="text-[12.5px] font-bold text-ink">{testimonial.name}</div>
                <div className="text-[11.5px] text-ink-faint">{testimonial.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
