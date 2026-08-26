'use client';

import { Button } from '@/components/ui/Button';
import { useAuth } from '@/components/auth/AuthProvider';

export function HeroStartLearningButton() {
  const { openAuthModal } = useAuth();
  return (
    <Button type="button" onClick={() => openAuthModal('signup')}>
      Start learning
    </Button>
  );
}
