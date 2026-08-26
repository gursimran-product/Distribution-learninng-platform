'use client';

import { useAuth } from '@/components/auth/AuthProvider';
import { ProfileMenu } from '@/components/auth/ProfileMenu';

/**
 * The one part of the (otherwise static) header that depends on session
 * state. Kept as its own client island so the rest of the header — and
 * every page that renders it — can stay statically generated; only this
 * component pays for client-side session checking.
 */
export function HeaderAuthStatus() {
  const { user, openAuthModal } = useAuth();

  if (user === undefined) {
    return <div className="h-10 w-[172px]" aria-hidden />;
  }

  if (user) {
    return <ProfileMenu user={user} />;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => openAuthModal('signin')}
        className="rounded-lg bg-transparent px-3 py-2.5 text-[13.5px] font-bold text-ink-dim hover:bg-granite-2 hover:text-ink"
      >
        Sign in
      </button>
      <button
        type="button"
        onClick={() => openAuthModal('signup')}
        className="rounded-[9px] bg-linear-to-br from-violet to-violet-deep px-[18px] py-2.5 text-[13.5px] font-bold text-onaccent hover:brightness-[1.08]"
      >
        Start learning
      </button>
    </>
  );
}
