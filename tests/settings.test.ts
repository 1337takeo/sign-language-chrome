import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SETTINGS, normalizeSettings, cornerPosition } from "../src/options/settings.ts";

test("empty or invalid storage gives defaults", () => {
  assert.deepEqual(normalizeSettings({}), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings(undefined), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings({ enabled: "yes", size: "big", corner: "middle" }), DEFAULT_SETTINGS);
});

test("valid values are kept, size is clamped", () => {
  assert.deepEqual(normalizeSettings({ enabled: false, size: 300, corner: "top-left" }), {
    enabled: false,
    size: 300,
    corner: "top-left",
  });
  assert.equal(normalizeSettings({ size: 5 }).size, 120);
  assert.equal(normalizeSettings({ size: 5000 }).size, 600);
});

test("corner positions", () => {
  assert.deepEqual(cornerPosition("top-left", 200, 1000, 800), { x: 20, y: 20 });
  assert.deepEqual(cornerPosition("bottom-right", 200, 1000, 800), { x: 780, y: 580 });
});

test("defaults are on", () => {
  assert.equal(DEFAULT_SETTINGS.enabled, true);
});
