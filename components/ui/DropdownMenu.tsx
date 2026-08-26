'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type DropdownMenuProps = {
  trigger: ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
  panelClassName?: string;
};

export function DropdownMenu({
  trigger,
  children,
  align = 'left',
  panelClassName,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  function close() {
    setOpen(false);
    containerRef.current?.querySelector<HTMLElement>('[data-dropdown-trigger]')?.focus();
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      {trigger}
      <div
        role="menu"
        className={cn(
          'absolute top-[calc(100%+6px)] z-40 min-w-[260px] rounded-[10px] border border-line-soft bg-granite-2 p-2 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_10px_30px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-150',
          align === 'left' ? 'left-0' : 'right-0',
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible -translate-y-1 opacity-0',
          panelClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}
