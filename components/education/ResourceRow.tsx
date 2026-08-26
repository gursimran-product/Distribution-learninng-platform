import { Badge } from '@/components/ui/Badge';
import { ProgressToggle } from '@/components/education/ProgressToggle';
import { cn } from '@/lib/cn';
import type { ResourceRow as ResourceRowData } from '@/lib/queries/resources';

export type PlayableResource = ResourceRowData & {
  progressStatus: 'not_started' | 'in_progress' | 'completed';
};

type ResourceRowProps = {
  resource: PlayableResource;
  coursePath: string;
  isAuthenticated: boolean;
  onPlay?: (resource: PlayableResource) => void;
};

export function ResourceRow({
  resource,
  coursePath,
  isAuthenticated,
  onPlay,
}: ResourceRowProps) {
  const isSearch = resource.kind === 'search';
  const topics = resource.topics.join(' · ');

  const iconAndTitle = (
    <>
      <span
        aria-hidden
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm',
          isSearch ? 'border border-line text-ink-faint' : 'bg-violet/16 text-violet',
        )}
      >
        {isSearch ? '↗' : '▶'}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold text-ink">{resource.title}</span>
        <span className="block text-[12px] text-ink-faint">{topics}</span>
      </span>
    </>
  );

  return (
    <div className="flex items-center gap-3.5 rounded-lg px-2 py-2.5 hover:bg-granite">
      {isSearch ? (
        <a
          href={`https://www.youtube.com/results?search_query=${resource.searchQuery}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 flex-1 items-center gap-3.5"
        >
          {iconAndTitle}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => onPlay?.(resource)}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
        >
          {iconAndTitle}
        </button>
      )}

      <span className="flex shrink-0 items-center gap-2.5">
        <ProgressToggle
          resourceId={resource.id}
          coursePath={coursePath}
          initialCompleted={resource.progressStatus === 'completed'}
          isAuthenticated={isAuthenticated}
        />
        {isSearch && <Badge variant="find-on-yt">Find on YT</Badge>}
        <Badge variant={resource.priority}>
          {resource.priority === 'core' ? 'Core' : 'Supporting'}
        </Badge>
      </span>
    </div>
  );
}
