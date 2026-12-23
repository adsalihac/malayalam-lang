import { PEN_COMMANDS } from './draw';
import { COMMANDS } from './games/drive';

/** A command that is not a keyword: the page a program runs on provides it. */
export interface Word {
  ml: string;
  manglish: string;
  en: string;
  /** What follows the word when the editor completes it, as a snippet. */
  args?: string;
}

/** Asks a question and waits for the answer. Works wherever output is shown. */
export const ASK: Word = {
  ml: 'ചോദിക്കുക',
  manglish: 'chodikkuka',
  en: 'ask a question and wait for the answer',
  args: '("${1:നിന്റെ പേര്?}")',
};

export const DRIVE_WORDS: Word[] = COMMANDS.map((c) => ({ ml: c.ml, manglish: c.manglish, en: c.en, args: '()' }));
export const DRAW_WORDS: Word[] = PEN_COMMANDS.map((c) => ({ ml: c.ml, manglish: c.manglish, en: c.en, args: c.args }));

/** Every command spelling in English letters, with the Malayalam it becomes. */
export const COMMAND_SPELLINGS: [string, string][] = [ASK]
  .concat(DRIVE_WORDS, DRAW_WORDS)
  .map((w): [string, string] => [w.manglish, w.ml]);
