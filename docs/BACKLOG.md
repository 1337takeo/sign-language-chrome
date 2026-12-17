# Backlog
Take the first unchecked item. Acceptance for every item: `npm run check` passes, plus the point named. `BLOCKED` on the line means wait for a human.

- [x] B1 Scaffold: package.json (`check` = typecheck, test, build), tsconfig, esbuild script, MV3 manifest, empty content script, one test, .gitignore. Point: `dist/manifest.json` exists.
- [x] B2 Cue reader: detect videos (also added later), emit caption cue changes from textTracks. Point: unit tests with fake tracks.
- [x] B3 Text to gloss: normalise, tokenise, drop fillers, English to ASL gloss table. Point: table-driven tests.
- [x] B4 Lexicon and dummy data: interface, JSON lexicon with about 20 dummy ASL glosses and a dummy one-handed fingerspelling alphabet. Point: tests for hit, miss, fallback.
- [x] B5 Renderer: canvas player with queue and lag dropping. Point: tests for timing logic.
- [x] B6 Overlay: draggable, resizable, labelled "experimental, not an interpreter", follows play, pause, seek, rate and fullscreen. Point: wired end to end.
- [x] B7 Options page and toolbar toggle, stored in chrome.storage. Point: tests for settings defaults.
- [ ] B8 YouTube caption adapter. Point: test with a saved DOM snippet written for this repo.
- [ ] B9 Demo page with a captioned local video element, README install steps (load unpacked), CI workflow running `npm run check`. Point: README steps match the build output.
