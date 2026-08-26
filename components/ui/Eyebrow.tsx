import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function Eyebrow({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-violet uppercase',
        "before:block before:h-px before:w-3.5 before:bg-violet before:content-['']",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
