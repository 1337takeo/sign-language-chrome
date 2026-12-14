import data from "./dummy.json" with { type: "json" };
import { createLexicon, type LexiconData } from "./lexicon.ts";

export const dummyLexicon = createLexicon(data as unknown as LexiconData);
