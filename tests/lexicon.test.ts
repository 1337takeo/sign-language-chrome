import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLexicon, resolve, type LexiconData } from "../src/lexicon/lexicon.ts";

const data: LexiconData = JSON.parse(readFileSync("src/lexicon/dummy.json", "utf8"));
const lex = createLexicon(data);

test("dummy data is marked dummy and has about 20 signs and a full alphabet", () => {
  assert.equal(data.dummy, true);
  assert.ok(Object.keys(data.signs).length >= 20);
  assert.equal(Object.keys(data.alphabet).length, 26);
});

test("lookup hit returns a dummy clip", () => {
  const clip = lex.lookup("HELLO");
  assert.ok(clip);
  assert.equal(clip.dummy, true);
  assert.ok(clip.frames.length > 0);
  assert.equal(clip.fingerspelled, undefined);
});

test("lookup miss returns undefined", () => {
  assert.equal(lex.lookup("ZEBRA"), undefined);
});

test("resolve uses signs for hits and fingerspells misses", () => {
  const clips = resolve(["HELLO", "ZEBRA"], lex);
  assert.equal(clips.length, 1 + 5);
  assert.equal(clips[0]!.fingerspelled, undefined);
  assert.deepEqual(clips.slice(1).map((c) => c.gloss), ["Z", "E", "B", "R", "A"]);
  assert.ok(clips.slice(1).every((c) => c.fingerspelled));
});

test("resolve skips characters without a letter clip", () => {
  const clips = resolve(["A-1B"], lex);
  assert.deepEqual(clips.map((c) => c.gloss), ["A", "B"]);
});

test("resolve of nothing is empty", () => {
  assert.deepEqual(resolve([], lex), []);
});
