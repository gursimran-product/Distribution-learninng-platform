'use client';

import { useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Avatar } from '@/components/ui/Avatar';
import { getInitials, displayNameFromUser } from '@/lib/initials';
import { signOut } from '@/lib/actions/auth';
import { useAuth } from '@/components/auth/AuthProvider';

type ProfileMenuProps = {
  user: User;
};

export function ProfileMenu({ user }: ProfileMenuProps) {
  const { refreshAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayName = displayNameFromUser(user);
  const memberSince = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  function close() {
    setOpen(false);
    containerRef.current?.querySelector<HTMLElement>('[data-dropdown-trigger]')?.focus();
  }

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    await refreshAuth();
    setSigningOut(false);
    close();
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <button
        type="button"
        data-dropdown-trigger
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full p-0.5 hover:bg-granite-2"
      >
        <Avatar initials={getInitials(displayName)} size={34} />
      </button>

      <div
        role="menu"
        className={
          'absolute top-[calc(100%+6px)] right-0 z-40 min-w-[260px] rounded-[10px] border border-line-soft bg-granite-2 p-4 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_10px_30px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-150 ' +
          (open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible -translate-y-1 opacity-0')
        }
      >
        <div className="mb-3 flex items-center gap-3">
          <Avatar initials={getInitials(displayName)} size={40} />
          <div className="min-w-0">
            <div className="truncate text-[13.5px] font-bold text-ink">{displayName}</div>
            <div className="truncate text-[11.5px] text-ink-faint">{user.email}</div>
          </div>
        </div>

        <dl className="mb-3 space-y-1.5 border-t border-line-soft pt-3">
          <div className="flex justify-between text-[12px]">
            <dt className="text-ink-faint">Plan</dt>
            <dd className="text-ink">Free</dd>
          </div>
          <div className="flex justify-between text-[12px]">
            <dt className="text-ink-faint">Course access</dt>
            <dd className="text-ink">All modules</dd>
          </div>
          <div className="flex justify-between text-[12px]">
            <dt className="text-ink-faint">Member since</dt>
            <dd className="text-ink">{memberSince}</dd>
          </div>
        </dl>

        <button
          type="button"
          role="menuitem"
          disabled={signingOut}
          onClick={() => void handleSignOut()}
          className="w-full rounded-lg border-[1.5px] border-line py-2.5 text-[13px] font-bold text-ink hover:border-green hover:text-green"
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  );
}
