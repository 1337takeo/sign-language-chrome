export interface CueLike {
  text: string;
}

export interface TrackLike {
  kind: string;
  mode: string;
  activeCues: ArrayLike<CueLike> | null;
  addEventListener(type: "cuechange", fn: () => void): void;
  removeEventListener(type: "cuechange", fn: () => void): void;
}

export interface TrackListLike {
  readonly length: number;
  [index: number]: TrackLike;
  addEventListener(type: "addtrack", fn: () => void): void;
  removeEventListener(type: "addtrack", fn: () => void): void;
}

export interface VideoLike {
  textTracks: TrackListLike;
}

/** Strip WebVTT inline tags and collapse whitespace. */
export function cleanCueText(raw: string): string {
  return raw.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function activeText(track: TrackLike): string {
  const cues = track.activeCues;
  if (!cues) return "";
  const parts: string[] = [];
  for (let i = 0; i < cues.length; i++) {
    const t = cleanCueText(cues[i].text);
    if (t) parts.push(t);
  }
  return parts.join(" ");
}

/**
 * Calls onText with the current caption text whenever it changes
 * (empty string when no cue is active). Returns a stop function.
 */
export function watchCues(video: VideoLike, onText: (text: string) => void): () => void {
  const tracks = new Map<TrackLike, () => void>();
  let last = "";

  const emit = () => {
    const parts: string[] = [];
    for (const track of tracks.keys()) {
      const t = activeText(track);
      if (t) parts.push(t);
    }
    const text = parts.join(" ");
    if (text !== last) {
      last = text;
      onText(text);
    }
  };

  const scan = () => {
    const list = video.textTracks;
    for (let i = 0; i < list.length; i++) {
      const track = list[i];
      if (track.kind !== "captions" && track.kind !== "subtitles") continue;
      if (tracks.has(track)) continue;
      // "hidden" fills activeCues without drawing the cues on the page.
      if (track.mode === "disabled") track.mode = "hidden";
      track.addEventListener("cuechange", emit);
      tracks.set(track, emit);
    }
    emit();
  };

  video.textTracks.addEventListener("addtrack", scan);
  scan();

  return () => {
    video.textTracks.removeEventListener("addtrack", scan);
    for (const [track, fn] of tracks) track.removeEventListener("cuechange", fn);
    tracks.clear();
  };
}

export interface RootLike {
  querySelectorAll(selector: "video"): ArrayLike<VideoLike>;
}

export interface ObserverLike {
  observe(target: unknown, options: { childList: boolean; subtree: boolean }): void;
  disconnect(): void;
}

/**
 * Calls onVideo once for every video in root, including ones added later.
 * Returns a stop function.
 */
export function watchVideos(
  root: RootLike,
  onVideo: (video: VideoLike) => void,
  makeObserver: (cb: () => void) => ObserverLike,
  observeTarget: unknown = root,
): () => void {
  const seen = new Set<VideoLike>();
  const scan = () => {
    const list = root.querySelectorAll("video");
    for (let i = 0; i < list.length; i++) {
      if (seen.has(list[i])) continue;
      seen.add(list[i]);
      onVideo(list[i]);
    }
  };
  const observer = makeObserver(scan);
  observer.observe(observeTarget, { childList: true, subtree: true });
  scan();
  return () => observer.disconnect();
}
