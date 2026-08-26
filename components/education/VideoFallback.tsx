import { buttonClasses } from '@/components/ui/Button';
import { watchUrl } from '@/lib/youtube';

type VideoFallbackProps = {
  youtubeId: string;
};

/**
 * Sits behind the iframe and is revealed on embed error or if the player
 * doesn't reach READY within 5 seconds — ARCHITECTURE.md §8.1.
 */
export function VideoFallback({ youtubeId }: VideoFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-line-soft bg-granite p-10 text-center">
      <p className="text-[13.5px] text-ink-dim">
        The embedded player didn&apos;t load. You can still watch it directly.
      </p>
      <a
        href={watchUrl(youtubeId)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses('primary')}
      >
        Watch this lesson
      </a>
    </div>
  );
}
