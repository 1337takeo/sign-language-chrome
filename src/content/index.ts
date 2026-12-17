import { watchCues, watchVideos, type VideoLike } from "./cues.ts";
import { mountOverlay } from "./overlay.ts";
import { DEFAULT_SETTINGS, loadSettings, normalizeSettings, type Settings } from "../options/settings.ts";

let settings: Settings = DEFAULT_SETTINGS;
const active = new Map<VideoLike, { stopCues(): void; stopOverlay(): void }>();

function start(video: VideoLike) {
  if (!settings.enabled || active.has(video)) return;
  const overlay = mountOverlay(video as HTMLVideoElement & VideoLike, settings);
  active.set(video, { stopCues: watchCues(video, overlay.onText), stopOverlay: overlay.stop });
}

function stopAll() {
  for (const a of active.values()) {
    a.stopCues();
    a.stopOverlay();
  }
  active.clear();
}

const videos = new Set<VideoLike>();
loadSettings().then((s) => {
  settings = s;
  watchVideos(
    document,
    (video: VideoLike) => {
      videos.add(video);
      start(video);
    },
    (cb) => new MutationObserver(cb),
    document.documentElement,
  );
});

chrome.storage.onChanged.addListener(async () => {
  const wasEnabled = settings.enabled;
  settings = normalizeSettings(await chrome.storage.sync.get(null));
  if (wasEnabled && !settings.enabled) stopAll();
  else if (!wasEnabled && settings.enabled) videos.forEach(start);
});
