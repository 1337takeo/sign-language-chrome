import type { Player } from "../render/player.ts";

export interface MediaLike {
  paused: boolean;
  playbackRate: number;
  addEventListener(type: string, fn: () => void): void;
  removeEventListener(type: string, fn: () => void): void;
}

const EVENTS = ["play", "playing", "pause", "waiting", "ratechange", "seeking", "emptied"];

/**
 * Keeps the player in step with the video: pause, rate and seeks.
 * A seek drops everything queued, the next cue is signed from scratch.
 */
export function syncPlayer(media: MediaLike, player: Player): () => void {
  const apply = () => {
    player.setPaused(media.paused);
    player.setRate(media.playbackRate);
  };
  const reset = () => {
    player.clear();
    apply();
  };
  const handlers: Array<[string, () => void]> = EVENTS.map((type) => [
    type,
    type === "seeking" || type === "emptied" ? reset : apply,
  ]);
  for (const [type, fn] of handlers) media.addEventListener(type, fn);
  apply();
  return () => {
    for (const [type, fn] of handlers) media.removeEventListener(type, fn);
  };
}
