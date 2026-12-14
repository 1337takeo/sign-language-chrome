// Lexicon: gloss -> clip. A clip is a sequence of frames, each frame a list of
// 2D keypoints in 0..1 canvas space. Unknown glosses are fingerspelled, never invented.

export type Keypoint = [number, number];
export type Frame = Keypoint[];

export interface Clip {
  gloss: string;
  frames: Frame[];
  fps: number;
  /** true when the clip is a letter-by-letter fallback, not a sign */
  fingerspelled?: boolean;
  /** true for hand-made placeholder data that is not a real sign */
  dummy: boolean;
}

export interface Lexicon {
  lookup(gloss: string): Clip | undefined;
  letter(char: string): Clip | undefined;
}

export interface LexiconData {
  dummy: boolean;
  fps: number;
  signs: Record<string, Frame[]>;
  alphabet: Record<string, Frame[]>;
}

export function createLexicon(data: LexiconData): Lexicon {
  const make = (gloss: string, frames: Frame[] | undefined, extra: Partial<Clip> = {}): Clip | undefined =>
    frames ? { gloss, frames, fps: data.fps, dummy: data.dummy, ...extra } : undefined;
  return {
    lookup: (gloss) => make(gloss, data.signs[gloss.toUpperCase()]),
    letter: (char) => make(char.toUpperCase(), data.alphabet[char.toUpperCase()], { fingerspelled: true }),
  };
}

/** Clips for a gloss list: the sign if known, else its letters (non A-Z characters are skipped). */
export function resolve(glosses: string[], lexicon: Lexicon): Clip[] {
  const clips: Clip[] = [];
  for (const gloss of glosses) {
    const hit = lexicon.lookup(gloss);
    if (hit) {
      clips.push(hit);
      continue;
    }
    for (const ch of gloss) {
      const letter = lexicon.letter(ch);
      if (letter) clips.push(letter);
    }
  }
  return clips;
}
