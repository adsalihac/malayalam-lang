import { KEYWORDS } from '@malayalamlang/core';
import { COMMAND_SPELLINGS } from './words';

/** Manglish spellings and the Malayalam keyword each one becomes. */
const TO_MALAYALAM = new Map(KEYWORDS.map((k) => [k.manglish, k.ml]));

/** The saved choice: on unless it was switched off. */
export const TYPING_KEY = 'typing';

/** Commands such as മുന്നോട്ട് are swapped as well, though they are not keywords. */
const COMMANDS = new Map(COMMAND_SPELLINGS);

/** The Malayalam word for a keyword or command typed in English letters, if it is one. */
export const toMalayalam = (word: string): string | undefined => TO_MALAYALAM.get(word) ?? COMMANDS.get(word);

/** True when the text already spells a keyword in English letters, so the writer has chosen Manglish. */
export function writesManglish(source: string): boolean {
  const words = code(source).match(/[a-z]+/g) ?? [];
  return words.some((word) => TO_MALAYALAM.has(word));
}

/** The source without its text and comments, which are never keywords. */
const code = (source: string) => source.replace(/"[^"\n]*"?|'[^'\n]*'?|\/\/.*/g, ' ');

/**
 * Whether the end of this line is code, not the inside of some text or a
 * comment, where a word must be left as typed.
 */
export const endsInCode = (line: string): boolean => !/["']|\/\//.test(line.replace(/"[^"\n]*"|'[^'\n]*'/g, ''));

export interface Swap {
  /** Where the word starts and ends in the line, counted from 0. */
  start: number;
  end: number;
  ml: string;
}

/**
 * The finished keywords on a line that should turn into Malayalam. A word is
 * finished once something follows it and the cursor has moved on from it.
 * `cursor` is how many characters of the line are before the cursor, if it is on this line.
 */
export function keywordsToSwap(line: string, cursor?: number): Swap[] {
  const swaps: Swap[] = [];
  for (const match of Array.from(line.matchAll(/[a-z]+/g))) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    const ml = toMalayalam(match[0]);
    if (!ml || end === cursor) continue;
    if (start > 0 && /[\w\u0D00-\u0D7F]/.test(line[start - 1])) continue;
    if (!/[\s(){};,]/.test(line[end] ?? ' ')) continue;
    if (endsInCode(line.slice(0, start))) swaps.push({ start, end, ml });
  }
  return swaps;
}
