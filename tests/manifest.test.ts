import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("manifest is MV3 with only the storage permission", () => {
  const m = JSON.parse(readFileSync("src/manifest.json", "utf8"));
  assert.equal(m.manifest_version, 3);
  assert.deepEqual(m.permissions, ["storage"]);
  assert.equal(m.host_permissions, undefined);
});

test("demo sources exist and the build copies them", () => {
  for (const f of ["demo/index.html", "demo/demo.js", "demo/demo.webm"]) assert.ok(existsSync(f), f);
  assert.match(readFileSync("scripts/build.mjs", "utf8"), /dist\/demo/);
});
