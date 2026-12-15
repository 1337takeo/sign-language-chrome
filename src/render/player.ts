import type { Clip, Frame } from "../lexicon/lexicon.ts";

export interface PlayerOptions {
  /** Pending signing longer than this (ms of video time) is dropped when a new cue arrives. */
  maxLagMs: number;
}

export interface Player {
  /** Queue the clips of a new cue. Drops stale backlog first if signing lags behind. */
  enqueue(clips: Clip[]): void;
  /** Advance by wall-clock milliseconds; scaled by rate, ignored while paused. */
  advance(dtMs: number): void;
  /** Frame to draw now, or undefined when idle. */
  frame(): Frame | undefined;
  /** Gloss of the clip being shown, or undefined when idle. */
  current(): Clip | undefined;
  pending(): number;
  setPaused(paused: boolean): void;
  setRate(rate: number): void;
  clear(): void;
}

export const clipDurationMs = (clip: Clip): number => (clip.frames.length / clip.fps) * 1000;

export function createPlayer(options: PlayerOptions): Player {
  let queue: Clip[] = [];
  let active: Clip | undefined;
  let elapsed = 0;
  let paused = false;
  let rate = 1;

  const next = (): void => {
    active = queue.shift();
    elapsed = 0;
  };

  const backlogMs = (): number => {
    let total = active ? Math.max(0, clipDurationMs(active) - elapsed) : 0;
    for (const clip of queue) total += clipDurationMs(clip);
    return total;
  };

  return {
    enqueue(clips) {
      if (clips.length === 0) return;
      if (backlogMs() > options.maxLagMs) {
        queue = [];
        active = undefined;
        elapsed = 0;
      }
      queue.push(...clips);
      if (!active) next();
    },
    advance(dtMs) {
      if (paused || dtMs <= 0 || rate <= 0) return;
      elapsed += dtMs * rate;
      while (active && elapsed >= clipDurationMs(active)) {
        const left = elapsed - clipDurationMs(active);
        next();
        elapsed = active ? left : 0;
      }
    },
    frame() {
      if (!active) return undefined;
      const index = Math.min(active.frames.length - 1, Math.floor((elapsed / 1000) * active.fps));
      return active.frames[index];
    },
    current: () => active,
    pending: () => queue.length + (active ? 1 : 0),
    setPaused(value) {
      paused = value;
    },
    setRate(value) {
      rate = value;
    },
    clear() {
      queue = [];
      active = undefined;
      elapsed = 0;
    },
  };
}
