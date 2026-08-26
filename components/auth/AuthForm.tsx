'use client';

import { useState, type FormEvent } from 'react';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { buttonClasses } from '@/components/ui/Button';
import { signIn, signUp } from '@/lib/actions/auth';
import type { AuthMode } from '@/components/auth/AuthModal';

type AuthFormProps = {
  mode: AuthMode;
  onSuccess: () => void;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = { name?: string; email?: string; password?: string };

export function AuthForm({ mode, onSuccess }: AuthFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const next: FieldErrors = {};
    if (mode === 'signup' && name.trim().length === 0) {
      next.name = 'Please enter your name.';
    }
    if (!EMAIL_PATTERN.test(email)) {
      next.email = 'Enter a valid email address.';
    }
    if (mode === 'signup' && password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    } else if (mode === 'signin' && password.length === 0) {
      next.password = 'Enter your password.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    const result =
      mode === 'signup'
        ? await signUp({ name, email, password })
        : await signIn({ email, password });
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    onSuccess();
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate>
      {mode === 'signup' && (
        <FormField label="Name" htmlFor="auth-name" error={errors.name}>
          <Input
            id="auth-name"
            type="text"
            placeholder="Your name"
            invalid={Boolean(errors.name)}
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
          />
        </FormField>
      )}

      <FormField label="Email" htmlFor="auth-email" error={errors.email}>
        <Input
          id="auth-email"
          type="email"
          placeholder="you@yourproduct.com"
          invalid={Boolean(errors.email)}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
      </FormField>

      <FormField label="Password" htmlFor="auth-password" error={errors.password}>
        <Input
          id="auth-password"
          type="password"
          placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
          invalid={Boolean(errors.password)}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
        />
      </FormField>

      {formError && <p className="mb-3.5 text-[13px] text-pink">{formError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className={buttonClasses('primary', true)}
      >
        {submitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
      </button>
    </form>
  );
}
