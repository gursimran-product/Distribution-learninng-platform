import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'outline';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  block?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-linear-to-br from-violet to-violet-deep text-onaccent hover:brightness-[1.08] disabled:bg-line disabled:text-ink-faint disabled:brightness-100',
  outline:
    'bg-transparent border-[1.5px] border-line text-ink hover:border-green hover:text-green disabled:bg-line disabled:text-ink-faint disabled:border-line',
};

/**
 * Shared with any non-<button> element styled as a button (e.g. a Next.js
 * Link acting as a CTA) so the two never drift apart.
 */
export function buttonClasses(variant: ButtonVariant = 'primary', block = false): string {
  return cn(
    'inline-block rounded-control border-none px-6 py-[13px] text-center text-[14.5px] font-bold transition duration-150',
    variantClasses[variant],
    block && 'w-full',
  );
}

export function Button({ variant = 'primary', block, className, ...props }: ButtonProps) {
  return <button className={cn(buttonClasses(variant, block), className)} {...props} />;
}
