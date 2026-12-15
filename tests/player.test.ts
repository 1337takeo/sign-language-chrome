import { test } from "node:test";
import assert from "node:assert/strict";
import { createPlayer, clipDurationMs } from "../src/render/player.ts";
import { drawFrame, type Ctx2D } from "../src/render/canvas.ts";
import type { Clip } from "../src/lexicon/lexicon.ts";

// 4 frames at 4 fps = 1000 ms; frame i is marked by its x coordinate.
const clip = (gloss: string, frames = 4): Clip => ({
  gloss,
  fps: 4,
  dummy: true,
  frames: Array.from({ length: frames }, (_, i) => [[i, 0]]),
});

test("duration comes from frame count and fps", () => {
  assert.equal(clipDurationMs(clip("A")), 1000);
});

test("idle player has no frame", () => {
  const p = createPlayer({ maxLagMs: 2000 });
  assert.equal(p.frame(), undefined);
  assert.equal(p.pending(), 0);
});

test("steps through frames and then the next clip", () => {
  const p = createPlayer({ maxLagMs: 5000 });
  p.enqueue([clip("A"), clip("B")]);
  assert.equal(p.frame()![0][0], 0);
  p.advance(260);
  assert.equal(p.frame()![0][0], 1);
  p.advance(800);
  assert.equal(p.current()!.gloss, "B");
  assert.equal(p.frame()![0][0], 0);
  p.advance(1000);
  assert.equal(p.frame(), undefined);
  assert.equal(p.current(), undefined);
});

test("one large step crosses several clips", () => {
  const p = createPlayer({ maxLagMs: 9000 });
  p.enqueue([clip("A"), clip("B"), clip("C")]);
  p.advance(2300);
  assert.equal(p.current()!.gloss, "C");
  assert.equal(p.frame()![0][0], 1);
});

test("pause freezes, rate scales time", () => {
  const p = createPlayer({ maxLagMs: 5000 });
  p.enqueue([clip("A")]);
  p.setPaused(true);
  p.advance(900);
  assert.equal(p.frame()![0][0], 0);
  p.setPaused(false);
  p.setRate(2);
  p.advance(300);
  assert.equal(p.frame()![0][0], 2);
});

test("small backlog is kept and appended", () => {
  const p = createPlayer({ maxLagMs: 3000 });
  p.enqueue([clip("A")]);
  p.enqueue([clip("B")]);
  assert.equal(p.pending(), 2);
  assert.equal(p.current()!.gloss, "A");
});

test("lagging backlog is dropped in favour of the newest cue", () => {
  const p = createPlayer({ maxLagMs: 1500 });
  p.enqueue([clip("A"), clip("B"), clip("C")]);
  p.advance(100);
  p.enqueue([clip("NEW")]);
  assert.equal(p.pending(), 1);
  assert.equal(p.current()!.gloss, "NEW");
  assert.equal(p.frame()![0][0], 0);
});

test("clear and empty enqueue", () => {
  const p = createPlayer({ maxLagMs: 1500 });
  p.enqueue([]);
  assert.equal(p.pending(), 0);
  p.enqueue([clip("A")]);
  p.clear();
  assert.equal(p.frame(), undefined);
});

test("drawFrame clears and plots scaled points", () => {
  const calls: string[] = [];
  const ctx: Ctx2D = {
    canvas: { width: 100, height: 200 },
    fillStyle: "",
    clearRect: () => calls.push("clear"),
    beginPath: () => {},
    arc: (x, y) => calls.push(`${x},${y}`),
    fill: () => {},
  };
  drawFrame(ctx, [[0.5, 0.5], [1, 0]]);
  assert.deepEqual(calls, ["clear", "50,100", "100,0"]);
  calls.length = 0;
  drawFrame(ctx, undefined);
  assert.deepEqual(calls, ["clear"]);
});
