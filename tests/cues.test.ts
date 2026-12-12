import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanCueText,
  watchCues,
  watchVideos,
  type ObserverLike,
  type TrackLike,
  type VideoLike,
} from "../src/content/cues.ts";

class FakeTrack implements TrackLike {
  activeCues: { text: string }[] | null = [];
  listeners = new Set<() => void>();
  kind: string;
  mode: string;
  constructor(kind = "captions", mode = "disabled") {
    this.kind = kind;
    this.mode = mode;
  }
  addEventListener(_t: "cuechange", fn: () => void) { this.listeners.add(fn); }
  removeEventListener(_t: "cuechange", fn: () => void) { this.listeners.delete(fn); }
  show(...texts: string[]) {
    this.activeCues = texts.map((text) => ({ text }));
    this.listeners.forEach((f) => f());
  }
}

class FakeVideo {
  tracks: FakeTrack[] = [];
  listeners = new Set<() => void>();
  textTracks = {
    get length() { return 0; },
  } as unknown as VideoLike["textTracks"];
  constructor() {
    const self = this;
    this.textTracks = new Proxy({} as Record<string | symbol, unknown>, {
      get(_t, p) {
        if (p === "length") return self.tracks.length;
        if (p === "addEventListener") return (_: string, fn: () => void) => self.listeners.add(fn);
        if (p === "removeEventListener") return (_: string, fn: () => void) => self.listeners.delete(fn);
        if (typeof p === "string" && /^\d+$/.test(p)) return self.tracks[Number(p)];
        return undefined;
      },
    }) as unknown as VideoLike["textTracks"];
  }
  add(track: FakeTrack) {
    this.tracks.push(track);
    this.listeners.forEach((f) => f());
  }
}

test("cleanCueText strips tags and whitespace", () => {
  assert.equal(cleanCueText("<i>Hello</i>\n  <c.yellow>world</c>"), "Hello world");
});

test("emits text on cue change and empty when cleared", () => {
  const v = new FakeVideo();
  const t = new FakeTrack();
  v.tracks.push(t);
  const got: string[] = [];
  watchCues(v as unknown as VideoLike, (s) => got.push(s));
  t.show("Hello there");
  t.show();
  assert.deepEqual(got, ["Hello there", ""]);
});

test("does not repeat identical text", () => {
  const v = new FakeVideo();
  const t = new FakeTrack();
  v.tracks.push(t);
  const got: string[] = [];
  watchCues(v as unknown as VideoLike, (s) => got.push(s));
  t.show("Same");
  t.show("Same");
  assert.deepEqual(got, ["Same"]);
});

test("joins multiple active cues", () => {
  const v = new FakeVideo();
  const t = new FakeTrack();
  v.tracks.push(t);
  const got: string[] = [];
  watchCues(v as unknown as VideoLike, (s) => got.push(s));
  t.show("one", "two");
  assert.deepEqual(got, ["one two"]);
});

test("disabled tracks become hidden; non-caption kinds are ignored", () => {
  const v = new FakeVideo();
  const cap = new FakeTrack("captions", "disabled");
  const meta = new FakeTrack("metadata", "disabled");
  v.tracks.push(cap, meta);
  watchCues(v as unknown as VideoLike, () => {});
  assert.equal(cap.mode, "hidden");
  assert.equal(meta.mode, "disabled");
  assert.equal(meta.listeners.size, 0);
});

test("showing tracks keep their mode", () => {
  const v = new FakeVideo();
  const t = new FakeTrack("subtitles", "showing");
  v.tracks.push(t);
  watchCues(v as unknown as VideoLike, () => {});
  assert.equal(t.mode, "showing");
});

test("picks up tracks added later and stops cleanly", () => {
  const v = new FakeVideo();
  const got: string[] = [];
  const stop = watchCues(v as unknown as VideoLike, (s) => got.push(s));
  const t = new FakeTrack();
  v.add(t);
  t.show("late");
  assert.deepEqual(got, ["late"]);
  stop();
  assert.equal(t.listeners.size, 0);
  assert.equal(v.listeners.size, 0);
});

test("watchVideos reports existing and later videos once", () => {
  const videos: VideoLike[] = [{} as VideoLike];
  const root = { querySelectorAll: () => videos };
  let trigger = () => {};
  let disconnected = false;
  const makeObserver = (cb: () => void): ObserverLike => {
    trigger = cb;
    return { observe() {}, disconnect() { disconnected = true; } };
  };
  const seen: VideoLike[] = [];
  const stop = watchVideos(root, (v) => seen.push(v), makeObserver);
  assert.equal(seen.length, 1);
  videos.push({} as VideoLike);
  trigger();
  trigger();
  assert.equal(seen.length, 2);
  stop();
  assert.ok(disconnected);
});
