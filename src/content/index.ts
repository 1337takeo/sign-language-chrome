import { watchCues, watchVideos, type VideoLike } from "./cues.ts";
import { mountOverlay } from "./overlay.ts";

watchVideos(
  document,
  (video: VideoLike) => {
    const overlay = mountOverlay(video as HTMLVideoElement & VideoLike);
    watchCues(video, overlay.onText);
  },
  (cb) => new MutationObserver(cb),
  document.documentElement,
);
