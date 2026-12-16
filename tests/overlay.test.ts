import { test } from "node:test";
import assert from "node:assert/strict";
import { dragRect, fitRect, resizeRect } from "../src/content/geometry.ts";
import { syncPlayer, type MediaLike } from "../src/content/sync.ts";
import { createPlayer } from "../src/render/player.ts";
import type { Clip } from "../src/lexicon/lexicon.ts";

const bounds = { w: 800, h: 600 };

test("drag stays inside the viewport", () => {
  const r = dragRect({ x: 10, y: 10, w: 200, h: 200 }, -50, 1000, bounds);
  assert.deepEqual(r, { x: 0, y: 400, w: 200, h: 200 });
});

test("resize keeps the corner, clamps to min and bounds", () => {
  const start = { x: 100, y: 100, w: 200, h: 200 };
  assert.deepEqual(resizeRect(start, 50, 20, bounds), { x: 100, y: 100, w: 250, h: 220 });
  assert.equal(resizeRect(start, -500, -500, bounds).w, 120);
  assert.equal(resizeRect(start, 5000, 0, bounds).w, 800);
  assert.equal(resizeRect(start, 5000, 0, bounds).x, 0);
});

test("fitRect pulls a rect back after the viewport shrinks", () => {
  assert.deepEqual(fitRect({ x: 700, y: 500, w: 200, h: 200 }, { w: 400, h: 300 }), { x: 200, y: 100, w: 200, h: 200 });
});

class FakeMedia implements MediaLike {
  paused = true;
  playbackRate = 1;
  fns = new Map<string, Set<() => void>>();
  addEventListener(t: string, f: () => void) {
    (this.fns.get(t) ?? this.fns.set(t, new Set()).get(t)!).add(f);
  }
  removeEventListener(t: string, f: () => void) {
    this.fns.get(t)?.delete(f);
  }
  fire(t: string) {
    this.fns.get(t)?.forEach((f) => f());
  }
}

const clip: Clip = { gloss: "A", fps: 4, dummy: true, frames: [[[0, 0]], [[1, 0]], [[2, 0]], [[3, 0]]] };

test("player follows pause, play and rate", () => {
  const m = new FakeMedia();
  const p = createPlayer({ maxLagMs: 5000 });
  syncPlayer(m, p);
  p.enqueue([clip]);
  p.advance(300);
  assert.equal(p.frame()![0][0], 0, "paused video holds the frame");
  m.paused = false;
  m.playbackRate = 2;
  m.fire("play");
  m.fire("ratechange");
  p.advance(300);
  assert.equal(p.frame()![0][0], 2);
});

test("seeking clears the queue", () => {
  const m = new FakeMedia();
  const p = createPlayer({ maxLagMs: 5000 });
  syncPlayer(m, p);
  p.enqueue([clip, clip]);
  m.fire("seeking");
  assert.equal(p.pending(), 0);
});

test("stop removes listeners", () => {
  const m = new FakeMedia();
  const stop = syncPlayer(m, createPlayer({ maxLagMs: 1 }));
  stop();
  assert.equal([...m.fns.values()].every((s) => s.size === 0), true);
});
