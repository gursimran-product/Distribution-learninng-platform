export function watchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

/** Minimal surface of the YouTube IFrame Player API this app relies on. */
export type YouTubePlayerState = -1 | 0 | 1 | 2 | 3 | 5;

export const YT_PLAYER_STATE = {
  ENDED: 0,
  PLAYING: 1,
} as const;
