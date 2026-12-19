# sign-language-chrome

Chrome extension that shows a sign language video overlay for videos that have captions.

**Experimental. Not a replacement for a human interpreter.** Word-by-word sign lookup is not a grammatical translation.

Status: in progress. Work queue: `docs/BACKLOG.md`. Design: `docs/ARCHITECTURE.md`. Background: `docs/RESEARCH.md`.

## Install (load unpacked)
1. `npm ci && npm run build` (Node 22 or newer). This writes the extension to `dist/`.
2. Open `chrome://extensions`, switch on Developer mode, choose "Load unpacked" and select the `dist/` folder.
3. Open `dist/demo/index.html` in Chrome. For `file://` pages, open the extension's details and switch on "Allow access to file URLs". Alternatively run `python3 -m http.server -d dist 8000` and open http://localhost:8000/demo/.
4. Press play. The overlay shows dummy shapes, not real signs. Unknown words are fingerspelled with a dummy alphabet.

The demo video is a generated test pattern; its captions are created in `demo/demo.js`.

`npm run check` runs typecheck, tests and build, and CI runs the same.

## Decisions a human has to make
- Target language: American Sign Language (ASL), from English captions.
- An ASL sign lexicon whose licence allows this use. Until then only dummy signs ship.
- Feedback from Deaf signers before any public release.
- Publishing to the Chrome Web Store.
