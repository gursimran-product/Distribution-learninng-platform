import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function Input({ invalid, className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'w-full rounded-[9px] border-[1.5px] border-line bg-granite px-3.5 py-3 font-body text-sm text-ink',
        'placeholder:text-ink-faint focus:border-violet focus:outline-none',
        invalid && 'border-pink',
        className,
      )}
      {...props}
    />
  );
}
