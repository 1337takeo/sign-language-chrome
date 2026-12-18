import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  isYouTube,
  readYouTubeCaptions,
  watchYouTubeCaptions,
  type CaptionRootLike,
} from "../src/content/adapters/youtube.ts";

const html = readFileSync(new URL("./fixtures/youtube-captions.html", import.meta.url), "utf8");

/** Minimal stand-in for a DOM root: finds caption segments in the saved snippet. */
function rootFrom(source: string): CaptionRootLike {
  return {
    querySelectorAll() {
      const out: { textContent: string }[] = [];
      for (const m of source.matchAll(/<span class="ytp-caption-segment">([^<]*)<\/span>/g)) {
        out.push({ textContent: m[1] });
      }
      return out;
    },
  };
}

test("reads caption segments from the saved player markup", () => {
  assert.equal(readYouTubeCaptions(rootFrom(html)), "Hello there, how are you?");
});

test("empty when no caption is drawn", () => {
  assert.equal(readYouTubeCaptions(rootFrom("<div></div>")), "");
});

test("recognises youtube hosts only", () => {
  assert.ok(isYouTube("www.youtube.com"));
  assert.ok(isYouTube("youtube.com"));
  assert.ok(!isYouTube("notyoutube.com"));
  assert.ok(!isYouTube("example.com"));
});

test("emits on change only and stops observing", () => {
  let source = html;
  const root: CaptionRootLike = { querySelectorAll: (s) => rootFrom(source).querySelectorAll(s) };
  let fire = () => {};
  let disconnected = false;
  const seen: string[] = [];
  const stop = watchYouTubeCaptions(
    root,
    (t) => seen.push(t),
    (cb) => {
      fire = cb;
      return { observe() {}, disconnect: () => (disconnected = true) };
    },
  );
  fire();
  source = '<span class="ytp-caption-segment">Next line</span>';
  fire();
  source = "";
  fire();
  assert.deepEqual(seen, ["Hello there, how are you?", "Next line", ""]);
  stop();
  assert.ok(disconnected);
});
