import type { ObserverLike } from "../cues.ts";
import { cleanCueText } from "../cues.ts";

export interface SegmentLike {
  textContent: string | null;
}

export interface CaptionRootLike {
  querySelectorAll(selector: string): ArrayLike<SegmentLike>;
}

/** YouTube draws captions as DOM nodes instead of filling video.textTracks. */
export const SEGMENT_SELECTOR = ".ytp-caption-segment";

export function isYouTube(hostname: string): boolean {
  return hostname === "youtube.com" || hostname.endsWith(".youtube.com");
}

/** Current caption text drawn by the YouTube player, empty if none. */
export function readYouTubeCaptions(root: CaptionRootLike): string {
  const segments = root.querySelectorAll(SEGMENT_SELECTOR);
  const parts: string[] = [];
  for (let i = 0; i < segments.length; i++) {
    const t = cleanCueText(segments[i].textContent ?? "");
    if (t) parts.push(t);
  }
  return parts.join(" ");
}

/**
 * Calls onText whenever the drawn caption text changes (empty when cleared).
 * Returns a stop function.
 */
export function watchYouTubeCaptions(
  root: CaptionRootLike,
  onText: (text: string) => void,
  makeObserver: (cb: () => void) => ObserverLike,
  observeTarget: unknown = root,
): () => void {
  let last = "";
  const emit = () => {
    const text = readYouTubeCaptions(root);
    if (text !== last) {
      last = text;
      onText(text);
    }
  };
  const observer = makeObserver(emit);
  observer.observe(observeTarget, { childList: true, subtree: true });
  emit();
  return () => observer.disconnect();
}
