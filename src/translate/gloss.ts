// English text -> ASL gloss list. Deliberately small and rule based:
// ASL is not signed English, so we drop words ASL does not sign and
// map a few common forms to their usual gloss. Not an interpreter.

const FILLERS = new Set([
  "a", "an", "the", "is", "are", "am", "was", "were", "be", "been", "being",
  "um", "uh", "er", "erm", "like", "just", "really", "very", "so", "well",
  "to", "of", "that", "this", "it", "there", "do", "does", "did",
]);

// Contractions are expanded first, so "don't" becomes "do not" -> NOT.
const CONTRACTIONS: Record<string, string[]> = {
  "don't": ["do", "not"],
  "doesn't": ["does", "not"],
  "didn't": ["did", "not"],
  "can't": ["can", "not"],
  "won't": ["will", "not"],
  "isn't": ["is", "not"],
  "aren't": ["are", "not"],
  "wasn't": ["was", "not"],
  "i'm": ["i", "am"],
  "i'll": ["i", "will"],
  "i've": ["i", "have"],
  "i'd": ["i", "would"],
  "you're": ["you"],
  "we're": ["we"],
  "they're": ["they"],
  "it's": ["it"],
  "that's": ["that"],
  "let's": ["let", "us"],
};

// Word -> gloss. Verb forms collapse to the base sign, pronouns to INDEX-style glosses.
const GLOSS_TABLE: Record<string, string> = {
  i: "ME", me: "ME", my: "MY", mine: "MY",
  you: "YOU", your: "YOUR", yours: "YOUR",
  he: "HE", she: "SHE", him: "HE", her: "SHE", his: "HIS",
  we: "WE", us: "WE", our: "OUR", they: "THEY", them: "THEY", their: "THEIR",
  hello: "HELLO", hi: "HELLO", hey: "HELLO",
  thanks: "THANK-YOU", thank: "THANK-YOU",
  please: "PLEASE", sorry: "SORRY", yes: "YES", no: "NO", not: "NOT",
  good: "GOOD", great: "GOOD", bad: "BAD",
  go: "GO", goes: "GO", going: "GO", went: "GO", gone: "GO",
  come: "COME", comes: "COME", coming: "COME", came: "COME",
  want: "WANT", wants: "WANT", wanted: "WANT", wanting: "WANT",
  love: "LOVE", loves: "LOVE", loved: "LOVE",
  need: "NEED", needs: "NEED", needed: "NEED",
  see: "SEE", sees: "SEE", saw: "SEE", seen: "SEE",
  know: "KNOW", knows: "KNOW", knew: "KNOW", known: "KNOW",
  help: "HELP", helps: "HELP", helped: "HELP",
  eat: "EAT", eats: "EAT", ate: "EAT", eaten: "EAT",
  what: "WHAT", where: "WHERE", who: "WHO", why: "WHY", when: "WHEN", how: "HOW",
  today: "TODAY", tomorrow: "TOMORROW", yesterday: "YESTERDAY", now: "NOW",
  will: "FUTURE", would: "FUTURE", shall: "FUTURE",
  have: "HAVE", has: "HAVE", had: "HAVE",
  can: "CAN", could: "CAN",
};

const TIME_WORDS = new Set(["TODAY", "TOMORROW", "YESTERDAY", "NOW"]);
const QUESTION_WORDS = new Set(["WHAT", "WHERE", "WHO", "WHY", "WHEN", "HOW"]);

export function normalise(text: string): string {
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/\[[^\]]*\]|\([^)]*\)/g, " ") // [MUSIC], (laughs)
    .replace(/[‘’]/g, "'")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenise(text: string): string[] {
  const words = normalise(text).match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];
  return words.flatMap((w) => CONTRACTIONS[w] ?? [w.replace(/'s$/, "")]);
}

/** Convert English caption text to a list of ASL glosses. */
export function toGloss(text: string): string[] {
  const isQuestion = text.trim().endsWith("?");
  const out: string[] = [];
  for (const token of tokenise(text)) {
    const mapped = GLOSS_TABLE[token];
    if (mapped) {
      out.push(mapped);
    } else if (!FILLERS.has(token)) {
      out.push(token.toUpperCase());
    }
  }
  // Collapse repeats (e.g. "going to go"), keep first.
  const glosses = out.filter((g, i) => g !== out[i - 1]);
  // ASL puts time first and question words last.
  const time = glosses.filter((g) => TIME_WORDS.has(g));
  const questions = isQuestion ? glosses.filter((g) => QUESTION_WORDS.has(g)) : [];
  const rest = glosses.filter(
    (g) => !TIME_WORDS.has(g) && !(isQuestion && QUESTION_WORDS.has(g)),
  );
  return [...time, ...rest, ...questions];
}
