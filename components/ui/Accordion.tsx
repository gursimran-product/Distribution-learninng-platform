'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type AccordionItemProps = {
  id: string;
  header: ReactNode;
  children: ReactNode;
  expanded: boolean;
  onToggle: () => void;
  disabled?: boolean;
  disabledLabel?: string;
  className?: string;
};

export function AccordionItem({
  id,
  header,
  children,
  expanded,
  onToggle,
  disabled,
  disabledLabel,
  className,
}: AccordionItemProps) {
  const panelId = `${id}-panel`;
  const buttonId = `${id}-trigger`;

  return (
    <div
      className={cn(
        'mb-3 overflow-hidden rounded-xl border border-line-soft bg-granite-2',
        className,
      )}
    >
      <button
        id={buttonId}
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        aria-disabled={disabled}
        aria-label={disabled ? disabledLabel : undefined}
        onClick={onToggle}
        className={cn(
          'flex w-full items-center gap-3.5 px-[18px] py-4 text-left hover:bg-granite',
          disabled && 'cursor-not-allowed',
        )}
      >
        {header}
      </button>
      {expanded && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="px-[18px] pt-1 pb-4"
        >
          {children}
        </div>
      )}
    </div>
  );
}
