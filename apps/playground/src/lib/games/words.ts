import type { Keyword } from '@malayalamlang/core';
import { MEANINGS } from '@/lib/meanings';

/** JavaScript spellings, where they differ from the name of the concept. */
const IN_JAVASCRIPT: Record<string, string> = { print: 'console.log', and: '&&', or: '||', not: '!' };

export interface WordRound {
  id: string;
  en: string;
  hint: string;
  /** What the tile for a word says. */
  match: (word: Keyword) => string;
  mono?: boolean;
}

export const WORD_ROUNDS: WordRound[] = [
  { id: 'meaning', en: 'Meaning', hint: 'what it does', match: (k) => MEANINGS[k.js] },
  { id: 'manglish', en: 'Manglish', hint: 'its Manglish spelling', match: (k) => k.manglish, mono: true },
  { id: 'javascript', en: 'JavaScript', hint: 'the same word in JavaScript', match: (k) => IN_JAVASCRIPT[k.js] ?? k.js, mono: true },
];

/** Where the best time for a round is kept. */
export const bestTimeKey = (round: string) => `words-best:${round}`;
