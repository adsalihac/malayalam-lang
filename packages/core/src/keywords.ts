/** One language keyword, in every spelling the lexer accepts. */
export interface Keyword {
  /** Malayalam spelling. */
  ml: string;
  /** Manglish (Latin letters) spelling. */
  manglish: string;
  /** The concept it stands for, named as in JavaScript. */
  js: string;
  /** Extra accepted spellings. */
  aliases?: string[];
}

export const KEYWORDS: Keyword[] = [
  { ml: 'കാണിക്കുക', manglish: 'kanikkuka', js: 'print' },
  { ml: 'എങ്കിൽ', manglish: 'enkil', js: 'if' },
  { ml: 'അല്ലെങ്കിൽ', manglish: 'allenkil', js: 'else' },
  { ml: 'എന്ത്', manglish: 'enth', js: 'while' },
  { ml: 'എതിരായ', manglish: 'ethiraya', js: 'for' },
  { ml: 'നിർത്തുക', manglish: 'nirthuka', js: 'break', aliases: ['തകർക്കുക'] },
  { ml: 'തുടരുക', manglish: 'thudaruka', js: 'continue' },
  { ml: 'ഫങ്ക്ഷൻ', manglish: 'function', js: 'function' },
  { ml: 'മടങ്ങി', manglish: 'matangi', js: 'return' },
  { ml: 'സത്യം', manglish: 'sathyam', js: 'true' },
  { ml: 'തെറ്റ്', manglish: 'thett', js: 'false' },
  { ml: 'നൾ', manglish: 'null', js: 'null' },
  { ml: 'വിവരണം', manglish: 'vivaranam', js: 'undefined' },
  { ml: 'കൂടെ', manglish: 'kude', js: 'and' },
  { ml: 'അഥവാ', manglish: 'athava', js: 'or' },
  { ml: 'അല്ല', manglish: 'alla', js: 'not' },
];

/** Every accepted spelling mapped to its concept. */
export const MALAYALAM_KEYWORDS: Record<string, string> = Object.fromEntries(
  KEYWORDS.flatMap((k) =>
    [k.ml, k.manglish, ...(k.aliases ?? [])].map((word) => [word, k.js])
  )
);

const LEGACY_CHILLU: Record<string, string> = {
  ണ: 'ൺ',
  ന: 'ൻ',
  ര: 'ർ',
  ല: 'ൽ',
  ള: 'ൾ',
  ക: 'ൿ',
};

/**
 * Different keyboards encode the same Malayalam word differently (old chillu
 * sequences, invisible joiners). Fold them so words that look equal are equal.
 */
export function normalizeWord(word: string): string {
  return word
    .normalize('NFC')
    .replace(/([ണനരലളക])\u0D4D\u200D/g, (_, c: string) => LEGACY_CHILLU[c])
    .replace(/[\u200C\u200D]/g, '');
}
