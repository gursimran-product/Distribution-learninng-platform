'use client';

import { createClient } from '@/lib/supabase/client';

type SocialButtonProps = {
  next?: string | undefined;
};

/**
 * Wired to a real Supabase OAuth call. Until Google is enabled as a
 * provider in the Supabase project (not done this session — see
 * progress.md), clicking this redirects to Supabase and shows Supabase's
 * own "provider not enabled" error rather than doing anything silently
 * wrong.
 */
export function SocialButton({ next }: SocialButtonProps) {
  async function handleClick() {
    const supabase = createClient();
    const redirectTo = new URL('/auth/callback', window.location.origin);
    if (next) redirectTo.searchParams.set('next', next);

    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectTo.toString() },
    });
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      className="flex w-full items-center justify-center gap-2.5 rounded-control border-[1.5px] border-line bg-transparent py-3 text-[13.5px] font-bold text-ink hover:border-green hover:text-green"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4.1-5.5 4.1-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3 14.7 2 12 2 6.9 2 2.8 6.1 2.8 11.2S6.9 20.4 12 20.4c6.1 0 9.4-4.3 9.4-9 0-.6-.1-1.1-.2-1.6H12z"
        />
      </svg>
      Continue with Google
    </button>
  );
}
