import { dragRect, fitRect, resizeRect, type Rect, type Size } from "./geometry.ts";
import { drawFrame } from "../render/canvas.ts";
import { toGloss } from "../translate/gloss.ts";
import { resolve } from "../lexicon/lexicon.ts";
import { dummyLexicon } from "../lexicon/dummy.ts";
import { createPlayer } from "../render/player.ts";
import { syncPlayer } from "./sync.ts";
import type { VideoLike } from "./cues.ts";
import { DEFAULT_SETTINGS, cornerPosition, type Settings } from "../options/settings.ts";

const LABEL = "Experimental, not an interpreter";

/** Mount an overlay for one video. Returns the cue handler and a stop function. */
export function mountOverlay(
  video: HTMLVideoElement & VideoLike,
  settings: Settings = DEFAULT_SETTINGS,
): {
  onText(text: string): void;
  stop(): void;
} {
  const player = createPlayer({ maxLagMs: 3000 });
  const stopSync = syncPlayer(video, player);

  const box = document.createElement("div");
  box.style.cssText =
    "position:fixed;z-index:2147483647;background:rgba(20,20,20,.85);color:#fff;" +
    "font:11px sans-serif;border-radius:6px;overflow:hidden;touch-action:none;display:none;";
  const label = document.createElement("div");
  label.textContent = LABEL;
  label.style.cssText = "padding:3px 6px;cursor:move;background:#000;user-select:none;";
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:calc(100% - 20px);";
  const grip = document.createElement("div");
  grip.style.cssText =
    "position:absolute;right:0;bottom:0;width:14px;height:14px;cursor:nwse-resize;background:#ffd54a;opacity:.7;";
  box.append(label, canvas, grip);

  const viewport = (): Size => ({ w: window.innerWidth, h: window.innerHeight });
  const start0 = cornerPosition(settings.corner, settings.size, window.innerWidth, window.innerHeight);
  let rect: Rect = fitRect({ ...start0, w: settings.size, h: settings.size }, viewport());
  const place = () => {
    rect = fitRect(rect, viewport());
    box.style.left = `${rect.x}px`;
    box.style.top = `${rect.y}px`;
    box.style.width = `${rect.w}px`;
    box.style.height = `${rect.h}px`;
    canvas.width = rect.w;
    canvas.height = rect.h - 20;
  };

  const track = (handle: HTMLElement, move: (start: Rect, dx: number, dy: number, b: Size) => Rect) => {
    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const start = rect;
      const x0 = e.clientX;
      const y0 = e.clientY;
      const onMove = (m: PointerEvent) => {
        rect = move(start, m.clientX - x0, m.clientY - y0, viewport());
        place();
      };
      const onUp = () => {
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
      };
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
    });
  };
  track(label, dragRect);
  track(grip, resizeRect);

  // The fullscreen element is the only thing that renders in fullscreen, so move into it.
  const attach = () => (document.fullscreenElement ?? document.body).append(box);
  attach();
  place();
  document.addEventListener("fullscreenchange", attach);
  window.addEventListener("resize", place);

  const ctx = canvas.getContext("2d")!;
  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    player.advance(now - last);
    last = now;
    drawFrame(ctx, player.frame());
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    onText(text) {
      const clips = resolve(toGloss(text), dummyLexicon);
      box.style.display = "block";
      player.enqueue(clips);
    },
    stop() {
      cancelAnimationFrame(raf);
      stopSync();
      document.removeEventListener("fullscreenchange", attach);
      window.removeEventListener("resize", place);
      box.remove();
    },
  };
}
