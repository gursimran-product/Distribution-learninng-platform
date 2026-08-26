'use client';

import { useState } from 'react';
import { markResourceComplete, markResourceIncomplete } from '@/lib/actions/progress';
import { cn } from '@/lib/cn';

type ProgressToggleProps = {
  resourceId: string;
  coursePath: string;
  initialCompleted: boolean;
  isAuthenticated: boolean;
};

/**
 * Optimistic: flips immediately, reverts with an inline retry on a failed
 * write. Never silently swallows a failure — ARCHITECTURE.md §8.4.
 *
 * Always renders the same controlled `<input>` regardless of auth state —
 * `isAuthenticated` starts `false` during the brief client-side session
 * check and flips to `true` once it resolves (AuthProvider). Branching
 * between a controlled and an uncontrolled checkbox for those two states
 * previously caused a "changing an uncontrolled input to be controlled"
 * warning (and a real, if brief, inconsistency) the moment that check
 * resolved for an already-signed-in visitor.
 */
export function ProgressToggle({
  resourceId,
  coursePath,
  initialCompleted,
  isAuthenticated,
}: ProgressToggleProps) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (!isAuthenticated || pending) return;

    const next = !completed;
    setCompleted(next);
    setFailed(false);
    setPending(true);

    const result = next
      ? await markResourceComplete(resourceId, 'completed', coursePath)
      : await markResourceIncomplete(resourceId, coursePath);

    setPending(false);
    if (!result.ok) {
      setCompleted(!next);
      setFailed(true);
    }
  }

  return (
    <span className="group relative flex items-center gap-1.5">
      <input
        type="checkbox"
        checked={completed}
        disabled={!isAuthenticated || pending}
        onChange={() => void toggle()}
        aria-label={
          !isAuthenticated
            ? 'Sign in to save progress'
            : completed
              ? 'Mark as not done'
              : 'Mark as done'
        }
        className={cn(
          'h-4 w-4 rounded border-line',
          isAuthenticated ? 'accent-green' : 'cursor-not-allowed accent-line',
          pending && 'opacity-60',
        )}
      />
      {!isAuthenticated && (
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-md bg-granite px-2 py-1 text-[10.5px] whitespace-nowrap text-ink-faint opacity-0 transition-opacity group-hover:opacity-100">
          Sign in to save progress
        </span>
      )}
      {failed && (
        <button
          type="button"
          onClick={() => void toggle()}
          className="text-[10.5px] text-pink underline"
        >
          Retry
        </button>
      )}
    </span>
  );
}
