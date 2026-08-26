'use client';

import { useState, type FormEvent } from 'react';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { buttonClasses } from '@/components/ui/Button';
import { requestPasswordReset } from '@/lib/actions/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ResetRequestPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!EMAIL_PATTERN.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const result = await requestPasswordReset(email);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSent(true);
  }

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[420px] rounded-card border border-line-soft bg-granite-2 p-8">
        <h1 className="mb-2 text-xl font-bold text-ink">Reset your password</h1>

        {sent ? (
          <p className="text-[13.5px] text-ink-dim">
            If an account exists for {email}, a reset link is on its way. Check your
            inbox.
          </p>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <p className="mb-5 text-[13.5px] text-ink-dim">
              Enter the email on your account and we&apos;ll send a link to reset your
              password.
            </p>
            <FormField label="Email" htmlFor="reset-email" error={error ?? undefined}>
              <Input
                id="reset-email"
                type="email"
                placeholder="you@yourproduct.com"
                invalid={Boolean(error)}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
              />
            </FormField>
            <button
              type="submit"
              disabled={submitting}
              className={buttonClasses('primary', true)}
            >
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
