import { watchCues, watchVideos, type VideoLike } from "./cues.ts";

watchVideos(
  document,
  (video: VideoLike) => {
    watchCues(video, () => {
      // consumed by the translate pipeline in a later step
    });
  },
  (cb) => new MutationObserver(cb),
  document.documentElement,
);
