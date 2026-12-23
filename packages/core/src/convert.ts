import { KEYWORDS } from './keywords.js';
import { Lexer } from './lexer.js';

export type Script = 'malayalam' | 'manglish';

/**
 * Rewrite a program's keywords in the other script. Names, strings, comments
 * and layout are left exactly as they are. Throws CompileError if the source
 * cannot be split into words.
 */
export function convertScript(source: string, to: Script): string {
  let result = '';
  let position = 0;

  for (const token of new Lexer(source).tokenize()) {
    if (!token.keyword) continue;
    const keyword = KEYWORDS.find((k) => k.js === token.keyword);
    if (!keyword) continue;
    result += source.slice(position, token.start);
    result += to === 'malayalam' ? keyword.ml : keyword.manglish;
    position = token.end;
  }

  return result + source.slice(position);
}
