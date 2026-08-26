import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type ModuleRowProps = {
  seq: string;
  name: string;
  unlocked: boolean;
  resourceCount: number;
  expanded: boolean;
  /** Rendered between the name block and the chevron/lock — the module
   * progress bar, when the caller has one to show. */
  trailing?: ReactNode;
};

export function ModuleRow({
  seq,
  name,
  unlocked,
  resourceCount,
  expanded,
  trailing,
}: ModuleRowProps) {
  return (
    <span className="flex w-full items-center gap-3.5">
      <span className="font-mono text-sm text-ink-faint">{seq}</span>
      <span className="flex-1">
        <span className="block text-[15px] font-bold text-ink">{name}</span>
        <span className="block text-[11.5px] text-ink-faint">
          {unlocked ? `${resourceCount} resources` : 'Locked'}
        </span>
      </span>
      {trailing}
      {unlocked ? (
        <span
          aria-hidden
          className={cn(
            'text-ink-faint transition-transform duration-150',
            expanded && 'rotate-90',
          )}
        >
          ▶
        </span>
      ) : (
        <span aria-hidden className="text-pink">
          🔒
        </span>
      )}
    </span>
  );
}
