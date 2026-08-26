'use client';

import { useEffect, useRef, useState } from 'react';
import { markResourceComplete } from '@/lib/actions/progress';
import { VideoFallback } from '@/components/education/VideoFallback';
import { watchUrl, YT_PLAYER_STATE } from '@/lib/youtube';

type YouTubePlayerInstance = {
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
};

type YouTubePlayerEvent = {
  data: number;
  target: YouTubePlayerInstance;
};

declare global {
  interface Window {
    YT?: {
      Player: new (
        target: HTMLElement,
        options: {
          videoId: string;
          host: string;
          playerVars?: Record<string, string | number>;
          events: {
            onReady?: () => void;
            onError?: () => void;
            onStateChange?: (event: YouTubePlayerEvent) => void;
          };
        },
      ) => YouTubePlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiLoadPromise: Promise<void> | null = null;

/** Loaded once per page and reused across every VideoPlayerStage mount. */
function loadYouTubeIframeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (apiLoadPromise) return apiLoadPromise;

  apiLoadPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(script);
  });
  return apiLoadPromise;
}

type VideoPlayerStageProps = {
  resourceId: string;
  youtubeId: string;
  moduleLabel: string;
  title: string;
  topics: string[];
  coursePath: string;
  isAuthenticated: boolean;
  onClose: () => void;
};

export function VideoPlayerStage({
  resourceId,
  youtubeId,
  moduleLabel,
  title,
  topics,
  coursePath,
  isAuthenticated,
  onClose,
}: VideoPlayerStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    let cancelled = false;
    let player: YouTubePlayerInstance | null = null;
    let readyTimeout: ReturnType<typeof setTimeout> | null = null;
    let pollInterval: ReturnType<typeof setInterval> | null = null;
    let markedInProgress = false;
    let markedComplete = false;

    function markInProgressOnce() {
      if (markedInProgress || !isAuthenticated) return;
      markedInProgress = true;
      void markResourceComplete(resourceId, 'in_progress', coursePath);
    }

    function markCompleteOnce() {
      if (markedComplete || !isAuthenticated) return;
      markedComplete = true;
      void markResourceComplete(resourceId, 'completed', coursePath);
    }

    void loadYouTubeIframeApi().then(() => {
      if (cancelled || !window.YT || !mountRef.current) return;

      // A fresh child element every effect run, never a static id. React
      // Strict Mode double-invokes this effect in dev (mount, cleanup,
      // mount) — the YouTube API replaces whatever target element it's
      // given with its own iframe, so re-running against the same
      // already-replaced element leaves the second Player instance
      // attached to nothing and silently deaf to every event. A brand
      // new element each time sidesteps that entirely.
      mountRef.current.innerHTML = '';
      const mountPoint = document.createElement('div');
      mountRef.current.appendChild(mountPoint);

      readyTimeout = setTimeout(() => setShowFallback(true), 5000);

      // Constructing via videoId/host (rather than wrapping a
      // pre-existing <iframe src="...">) is required for
      // youtube-nocookie.com specifically: the API's "take control of an
      // existing iframe" mode only recognizes youtube.com embeds and
      // silently never fires any event for a nocookie one — confirmed
      // empirically, not documented anywhere obvious.
      player = new window.YT.Player(mountPoint, {
        videoId: youtubeId,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onReady: () => {
            if (readyTimeout) clearTimeout(readyTimeout);
          },
          onError: () => setShowFallback(true),
          onStateChange: (event) => {
            if (event.data === YT_PLAYER_STATE.PLAYING) {
              markInProgressOnce();
              if (pollInterval) clearInterval(pollInterval);
              pollInterval = setInterval(() => {
                const duration = event.target.getDuration();
                if (duration > 0 && event.target.getCurrentTime() / duration >= 0.9) {
                  markCompleteOnce();
                  if (pollInterval) clearInterval(pollInterval);
                }
              }, 2000);
            } else if (event.data === YT_PLAYER_STATE.ENDED) {
              markCompleteOnce();
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (readyTimeout) clearTimeout(readyTimeout);
      if (pollInterval) clearInterval(pollInterval);
      player?.destroy();
    };
  }, [youtubeId, resourceId, coursePath, isAuthenticated]);

  return (
    <div
      ref={containerRef}
      className="mb-8 overflow-hidden rounded-2xl border border-line-soft bg-granite-2"
    >
      <div className="relative aspect-video bg-void">
        {showFallback && (
          <div className="absolute inset-0 z-10">
            <VideoFallback youtubeId={youtubeId} />
          </div>
        )}
        <div ref={mountRef} className="h-full w-full" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <span className="block font-mono text-[11px] text-violet">{moduleLabel}</span>
          <h4 className="text-[15px] font-bold text-ink">{title}</h4>
          <p className="text-[12px] text-ink-faint">{topics.join(' · ')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href={watchUrl(youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12.5px] font-bold text-ink-dim hover:text-ink"
          >
            Open on YouTube
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border-[1.5px] border-line px-3 py-1.5 text-[12.5px] font-bold text-ink hover:border-green hover:text-green"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
