'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { buttonClasses } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';

/**
 * The reset link's tokens live in the URL hash, which the server never
 * sees — the browser Supabase client parses it on mount and establishes a
 * recovery session, so updateUser() here must go through that client, not
 * a Server Action. See the comment in lib/actions/auth.ts.
 */
export default function ResetConfirmPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) {
        setReady(true);
      }
    });

    // Covers the case where the recovery event already fired before this
    // listener attached.
    const timeout = setTimeout(() => {
      void supabase.auth.getSession().then(({ data }) => {
        if (data.session) setReady(true);
        else setLinkInvalid(true);
      });
    }, 1500);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.push('/'), 2000);
  }

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[420px] rounded-card border border-line-soft bg-granite-2 p-8">
        <h1 className="mb-5 text-xl font-bold text-ink">Set a new password</h1>

        {linkInvalid && (
          <p className="text-[13.5px] text-pink">
            This reset link is invalid or has expired. Request a new one from the sign-in
            screen.
          </p>
        )}

        {!linkInvalid && !ready && (
          <p className="text-[13.5px] text-ink-dim">Verifying your link…</p>
        )}

        {ready && !done && (
          <form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <FormField
              label="New password"
              htmlFor="new-password"
              error={error ?? undefined}
            >
              <Input
                id="new-password"
                type="password"
                placeholder="At least 8 characters"
                invalid={Boolean(error)}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
              />
            </FormField>
            <button
              type="submit"
              disabled={submitting}
              className={buttonClasses('primary', true)}
            >
              {submitting ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        )}

        {done && (
          <p className="text-[13.5px] text-green">Password updated. Redirecting…</p>
        )}
      </div>
    </main>
  );
}
