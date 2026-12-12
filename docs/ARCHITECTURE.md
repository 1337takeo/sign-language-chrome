# Architecture

First target: English captions to American Sign Language (ASL). Other languages later, behind the same interfaces.
ASL has its own grammar and is not signed English.

Flow: `<video>` captions -> cue text -> glosses -> sign clips -> overlay synced to the video.

```
src/
  manifest.json
  content/    detect videos, read cues (video.textTracks), mount overlay
  translate/  text -> gloss list (pure functions)
  lexicon/    Lexicon interface: lookup(gloss) -> clip | undefined; JSON dummy lexicon
  render/     play clips on a canvas; fingerspelling fallback
  options/    on/off, overlay size and position
tests/
```

- Build: esbuild to `dist/`; tests: `node --test`; types: `tsc --noEmit`. No other runtime dependencies.
- A clip is a sequence of 2D pose keypoints (JSON). Dummy clips are hand-made shapes, clearly not real signs.
- Unknown word: fingerspell. Never invent a sign.
- Sync: follow video play, pause, seek and rate. If signing lags behind, drop to the current cue.
- Site adapters only where `textTracks` is empty (YouTube first). Each adapter is one file.
- Later, not now: speech recognition for videos without captions, a real lexicon, better gloss grammar.
