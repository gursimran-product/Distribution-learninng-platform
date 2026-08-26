'use client';

import { useState } from 'react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const STATS = [
  { num: '740', lbl: 'Founders on the list' },
  { num: '1 to 2', lbl: 'Emails per week' },
  { num: '40+', lbl: 'Countries reached' },
];

export function NewsletterForm() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="mx-auto max-w-[680px] rounded-card border border-line-soft bg-granite-2 p-[34px] text-center">
      <Eyebrow className="mb-4 justify-center">The catch all</Eyebrow>
      <h2 className="text-[28px]">Get the ScAile newsletter</h2>
      <p>
        One or two emails a week, new course modules and upcoming community news. Nothing
        else.
      </p>

      {subscribed ? (
        <p className="mt-4 text-[13.5px] font-bold text-green">
          You are on the list. First email lands within the week.
        </p>
      ) : (
        <form
          className="mx-auto mt-[22px] flex max-w-[420px] flex-wrap justify-center gap-2.5"
          onSubmit={(event) => {
            event.preventDefault();
            setSubscribed(true);
          }}
        >
          <Input
            type="email"
            name="email"
            required
            placeholder="you@yourproduct.com"
            aria-label="Email address"
            className="min-w-[200px] flex-1"
          />
          <Button type="submit">Subscribe</Button>
        </form>
      )}

      <div className="mt-7 flex flex-wrap justify-center gap-9">
        {STATS.map((stat) => (
          <div key={stat.lbl}>
            <div className="font-display text-[26px] font-bold text-ink">{stat.num}</div>
            <div className="font-mono text-[10.5px] tracking-[0.06em] text-ink-faint uppercase">
              {stat.lbl}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
