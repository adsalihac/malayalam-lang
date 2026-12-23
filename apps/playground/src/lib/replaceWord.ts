import { Lexer } from '@malayalamlang/core';

/** Replace a name everywhere in the code, leaving strings and comments alone. */
export function replaceWord(source: string, from: string, to: string): string {
  let result = '';
  let position = 0;
  for (const token of new Lexer(source).tokenize()) {
    if (token.type !== 'IDENTIFIER' || token.value !== from) continue;
    result += source.slice(position, token.start) + to;
    position = token.end;
  }
  return result + source.slice(position);
}
