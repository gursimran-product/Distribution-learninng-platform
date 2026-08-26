'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { buttonClasses } from '@/components/ui/Button';
import { signOut } from '@/lib/actions/auth';
import { useAuth } from '@/components/auth/AuthProvider';

export function SignOutButton() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleClick() {
    setSigningOut(true);
    await signOut();
    await refreshAuth();
    router.push('/');
  }

  return (
    <button
      type="button"
      disabled={signingOut}
      onClick={() => void handleClick()}
      className={buttonClasses('outline', true)}
    >
      {signingOut ? 'Signing out…' : 'Sign out'}
    </button>
  );
}
