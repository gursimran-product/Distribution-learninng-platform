import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant = 'core' | 'supporting' | 'find-on-yt' | 'coming-soon';

const variantClasses: Record<BadgeVariant, string> = {
  core: 'bg-violet/16 text-violet',
  supporting: 'bg-granite-2 text-ink-faint border border-line',
  'find-on-yt': 'bg-pink/14 text-pink',
  'coming-soon':
    'bg-pink/12 text-pink border border-pink/30 px-3 py-1.5 text-[10.5px] tracking-[0.1em]',
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant: BadgeVariant;
};

export function Badge({ variant, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2 py-1 font-mono text-[9.5px] tracking-[0.05em] whitespace-nowrap uppercase',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
