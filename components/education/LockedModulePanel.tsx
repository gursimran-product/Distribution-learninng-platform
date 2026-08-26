import { buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

type LockedModulePanelProps = {
  onUnlockClick: () => void;
};

export function LockedModulePanel({ onUnlockClick }: LockedModulePanelProps) {
  return (
    <div className="rounded-[10px] border border-line-soft bg-granite p-5 text-center">
      <p className="text-[13.5px] text-ink-dim">
        Sign up free to unlock this module and the rest of the course.
      </p>
      <button
        type="button"
        className={cn(buttonClasses('primary'), 'mt-4')}
        onClick={onUnlockClick}
      >
        Sign up to unlock
      </button>
    </div>
  );
}
