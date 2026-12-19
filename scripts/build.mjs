import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await build({
  entryPoints: {
    content: "src/content/index.ts",
    background: "src/background/index.ts",
    options: "src/options/index.ts",
  },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome110",
});
await cp("src/manifest.json", "dist/manifest.json");
await cp("src/options/options.html", "dist/options.html");
await cp("demo", "dist/demo", { recursive: true });
