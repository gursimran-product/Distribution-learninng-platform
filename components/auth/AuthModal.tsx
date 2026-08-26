'use client';

import Link from 'next/link';
import { Dialog } from '@/components/ui/Dialog';
import { AuthForm } from '@/components/auth/AuthForm';
import { SocialButton } from '@/components/auth/SocialButton';

export type AuthMode = 'signup' | 'signin';

type AuthModalProps = {
  open: boolean;
  mode: AuthMode;
  next?: string | undefined;
  onClose: () => void;
  onModeChange: (mode: AuthMode) => void;
  onSuccess: () => void;
};

export function AuthModal({
  open,
  mode,
  next,
  onClose,
  onModeChange,
  onSuccess,
}: AuthModalProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-label={mode === 'signup' ? 'Create your account' : 'Welcome back'}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 text-xl text-ink-faint hover:text-ink"
      >
        ✕
      </button>

      <h3 className="text-lg font-bold text-ink">
        {mode === 'signup' ? 'Create your account' : 'Welcome back'}
      </h3>
      <p className="mt-2 mb-5 text-[13.5px] text-ink-dim">
        Unlock every module and join the founders learning distribution.
      </p>

      <SocialButton next={next} />

      <div className="my-5 flex items-center gap-3 text-[11.5px] text-ink-faint">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <AuthForm mode={mode} onSuccess={onSuccess} />

      {mode === 'signin' && (
        <Link
          href="/auth/reset/request"
          className="mt-3 block text-center text-[12.5px] text-ink-faint hover:text-ink"
        >
          Forgot your password?
        </Link>
      )}

      <button
        type="button"
        onClick={() => onModeChange(mode === 'signup' ? 'signin' : 'signup')}
        className="mt-4 w-full text-center text-[13px] text-ink-dim hover:text-ink"
      >
        {mode === 'signup'
          ? 'Already have an account? Sign in'
          : "Don't have an account? Sign up"}
      </button>
    </Dialog>
  );
}
