import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SwooshVariant = 'violet' | 'pink';

const paths: Record<SwooshVariant, string> = {
  violet: 'M2,8 Q25,2 50,6 T98,4',
  pink: 'M1,7 Q20,3 40,7 T80,5 T99,7',
};

const strokeClasses: Record<SwooshVariant, string> = {
  violet: 'stroke-violet',
  pink: 'stroke-pink',
};

type SwooshProps = {
  variant: SwooshVariant;
  children: ReactNode;
  className?: string;
};

export function Swoosh({ variant, children, className }: SwooshProps) {
  return (
    <span className={cn('relative inline-block whitespace-nowrap', className)}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 12"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-2.5 left-[-3%] h-4 w-[106%] overflow-visible"
      >
        <path
          d={paths[variant]}
          fill="none"
          className={strokeClasses[variant]}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
