'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { AuthModal, type AuthMode } from '@/components/auth/AuthModal';

type AuthContextValue = {
  /** undefined until the first client-side session check resolves. */
  user: User | null | undefined;
  openAuthModal: (mode: AuthMode, next?: string) => void;
  /** Re-syncs both this context's user and every Server Component on the
   * current route. Auth Server Actions set cookies but don't otherwise
   * notify this browser client, so callers must invoke this after a
   * successful signIn/signUp/signOut for the UI to reflect it immediately. */
  refreshAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [modal, setModal] = useState<{
    open: boolean;
    mode: AuthMode;
    next?: string | undefined;
  }>({
    open: false,
    mode: 'signup',
  });
  const isFirstEvent = useRef(true);

  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (isFirstEvent.current) {
        isFirstEvent.current = false;
        return;
      }
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const openAuthModal = useCallback((mode: AuthMode, next?: string) => {
    setModal({ open: true, mode, next });
  }, []);

  const closeAuthModal = useCallback(() => setModal((m) => ({ ...m, open: false })), []);

  const refreshAuth = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
    router.refresh();
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, openAuthModal, refreshAuth }}>
      {children}
      <AuthModal
        open={modal.open}
        mode={modal.mode}
        next={modal.next}
        onClose={closeAuthModal}
        onModeChange={(mode) => setModal((m) => ({ ...m, mode }))}
        onSuccess={() => {
          void refreshAuth().then(closeAuthModal);
        }}
      />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
