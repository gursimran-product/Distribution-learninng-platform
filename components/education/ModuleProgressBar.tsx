type ModuleProgressBarProps = {
  completed: number;
  total: number;
};

export function ModuleProgressBar({ completed, total }: ModuleProgressBarProps) {
  if (total === 0) return null;
  const pct = Math.round((completed / total) * 100);

  return (
    <div className="flex items-center gap-2">
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${completed} of ${total} resources complete`}
        className="h-1.5 w-16 overflow-hidden rounded-full bg-line-soft"
      >
        <div className="h-full rounded-full bg-green" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10.5px] text-ink-faint">
        {completed}/{total}
      </span>
    </div>
  );
}
