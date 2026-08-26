import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type AvatarVariant = 'self' | 'other';

const variantClasses: Record<AvatarVariant, string> = {
  self: 'bg-linear-to-br from-violet to-violet-deep',
  other: 'bg-linear-to-br from-green to-green-deep',
};

type AvatarProps = HTMLAttributes<HTMLDivElement> & {
  initials: string;
  variant?: AvatarVariant;
  size?: number;
};

export function Avatar({
  initials,
  variant = 'self',
  size = 34,
  className,
  ...props
}: AvatarProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-mono font-semibold text-onaccent',
        variantClasses[variant],
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      {...props}
    >
      {initials}
    </div>
  );
}
