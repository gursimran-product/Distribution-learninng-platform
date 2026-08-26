import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
};

export function Card({ interactive, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-line-soft bg-granite-2 p-6',
        interactive && 'transition-colors duration-150 hover:border-violet',
        className,
      )}
      {...props}
    />
  );
}
