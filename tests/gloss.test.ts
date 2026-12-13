import { test } from "node:test";
import assert from "node:assert/strict";
import { normalise, toGloss, tokenise } from "../src/translate/gloss.ts";

test("normalise strips markup, sound cues and case", () => {
  assert.equal(normalise("<i>Hello</i>  [MUSIC] World (laughs)"), "hello world");
  assert.equal(normalise("It’s  fine"), "it's fine");
});

test("tokenise expands contractions", () => {
  assert.deepEqual(tokenise("I don't know"), ["i", "do", "not", "know"]);
  assert.deepEqual(tokenise("Let's go"), ["let", "us", "go"]);
  assert.deepEqual(tokenise(""), []);
});

const cases: [string, string[]][] = [
  ["Hello, how are you?", ["HELLO", "YOU", "HOW"]],
  ["I am going to the store", ["ME", "GO", "STORE"]],
  ["I don't know", ["ME", "NOT", "KNOW"]],
  ["Tomorrow I will eat", ["TOMORROW", "ME", "FUTURE", "EAT"]],
  ["I will eat tomorrow", ["TOMORROW", "ME", "FUTURE", "EAT"]],
  ["Where is the bathroom?", ["BATHROOM", "WHERE"]],
  ["Where is the bathroom", ["WHERE", "BATHROOM"]],
  ["um, uh, like", []],
  ["[MUSIC]", []],
  ["Thanks, thank you", ["THANK-YOU", "YOU"]],
  ["She saw him", ["SHE", "SEE", "HE"]],
];
for (const [input, expected] of cases) {
  test(`toGloss: ${input}`, () => assert.deepEqual(toGloss(input), expected));
}
