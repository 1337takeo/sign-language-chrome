import type { Frame } from "../lexicon/lexicon.ts";

export interface Ctx2D {
  canvas: { width: number; height: number };
  clearRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  arc(x: number, y: number, r: number, a0: number, a1: number): void;
  fill(): void;
  fillStyle: string | CanvasGradient | CanvasPattern;
}

/** Draw keypoints (0..1 space) as dots. Pass undefined to clear. */
export function drawFrame(ctx: Ctx2D, frame: Frame | undefined): void {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  if (!frame) return;
  ctx.fillStyle = "#ffd54a";
  const r = Math.max(2, Math.min(width, height) * 0.015);
  for (const [x, y] of frame) {
    ctx.beginPath();
    ctx.arc(x * width, y * height, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
