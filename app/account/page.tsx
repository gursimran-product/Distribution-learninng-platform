import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { displayNameFromUser, getInitials } from '@/lib/initials';
import { Avatar } from '@/components/ui/Avatar';
import { SignOutButton } from '@/components/auth/SignOutButton';

export const metadata: Metadata = {
  title: 'Account — ScAile',
};

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/');

  const displayName = displayNameFromUser(user);
  const memberSince = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[480px] rounded-card border border-line-soft bg-granite-2 p-8">
        <div className="mb-6 flex items-center gap-4">
          <Avatar initials={getInitials(displayName)} size={56} />
          <div>
            <div className="text-lg font-bold text-ink">{displayName}</div>
            <div className="text-[13px] text-ink-faint">{user.email}</div>
          </div>
        </div>

        <dl className="mb-6 space-y-3 border-t border-line-soft pt-5">
          <div className="flex justify-between text-[13.5px]">
            <dt className="text-ink-faint">Plan</dt>
            <dd className="font-bold text-ink">Free</dd>
          </div>
          <div className="flex justify-between text-[13.5px]">
            <dt className="text-ink-faint">Course access</dt>
            <dd className="font-bold text-ink">All modules</dd>
          </div>
          <div className="flex justify-between text-[13.5px]">
            <dt className="text-ink-faint">Member since</dt>
            <dd className="font-bold text-ink">{memberSince}</dd>
          </div>
        </dl>

        <SignOutButton />
      </div>
    </main>
  );
}
