import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("manifest is MV3 with no permissions", () => {
  const m = JSON.parse(readFileSync("src/manifest.json", "utf8"));
  assert.equal(m.manifest_version, 3);
  assert.equal(m.permissions, undefined);
});
