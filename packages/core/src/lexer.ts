import { CompileError } from './errors.js';
import { MALAYALAM_KEYWORDS, normalizeWord } from './keywords.js';

export { MALAYALAM_KEYWORDS } from './keywords.js';
export const MALAYALAM_TO_JS: { [key: string]: string } = MALAYALAM_KEYWORDS;

export type TokenType =
  | 'PRINT'
  | 'IF'
  | 'ELSE'
  | 'WHILE'
  | 'FOR'
  | 'FUNCTION'
  | 'RETURN'
  | 'TRUE'
  | 'FALSE'
  | 'NULL'
  | 'UNDEFINED'
  | 'BREAK'
  | 'CONTINUE'
  | 'TYPEOF'
  | 'AND'
  | 'OR'
  | 'NOT'
  | 'IDENTIFIER'
  | 'NUMBER'
  | 'STRING'
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACE'
  | 'RBRACE'
  | 'LBRACKET'
  | 'RBRACKET'
  | 'DOT'
  | 'SEMICOLON'
  | 'COMMA'
  | 'EQUALS'
  | 'PLUS'
  | 'MINUS'
  | 'MULTIPLY'
  | 'DIVIDE'
  | 'MODULO'
  | 'EQ'
  | 'NE'
  | 'LT'
  | 'GT'
  | 'LE'
  | 'GE'
  | 'INCREMENT'
  | 'DECREMENT'
  | 'PLUS_EQUALS'
  | 'MINUS_EQUALS'
  | 'EOF';

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
  /** Offsets of the token in the source text. */
  start: number;
  end: number;
  /** The concept a keyword stands for, e.g. `if`. */
  keyword?: string;
}

// Keyword to token type mapping
const KEYWORD_TOKEN_MAP: { [key: string]: TokenType } = {
  print: 'PRINT',
  if: 'IF',
  else: 'ELSE',
  while: 'WHILE',
  for: 'FOR',
  function: 'FUNCTION',
  return: 'RETURN',
  true: 'TRUE',
  false: 'FALSE',
  null: 'NULL',
  undefined: 'UNDEFINED',
  break: 'BREAK',
  continue: 'CONTINUE',
  typeof: 'TYPEOF',
  and: 'AND',
  or: 'OR',
  not: 'NOT',
};

const OPERATORS: { [key: string]: TokenType } = {
  '==': 'EQ',
  '!=': 'NE',
  '<=': 'LE',
  '>=': 'GE',
  '&&': 'AND',
  '||': 'OR',
  '++': 'INCREMENT',
  '--': 'DECREMENT',
  '+=': 'PLUS_EQUALS',
  '-=': 'MINUS_EQUALS',
  '!': 'NOT',
  '(': 'LPAREN',
  ')': 'RPAREN',
  '{': 'LBRACE',
  '}': 'RBRACE',
  '[': 'LBRACKET',
  ']': 'RBRACKET',
  '.': 'DOT',
  ';': 'SEMICOLON',
  ',': 'COMMA',
  '=': 'EQUALS',
  '+': 'PLUS',
  '-': 'MINUS',
  '*': 'MULTIPLY',
  '/': 'DIVIDE',
  '%': 'MODULO',
  '<': 'LT',
  '>': 'GT',
};

const ESCAPES: { [key: string]: string } = { n: '\n', t: '\t' };

const lookup = <T>(table: { [key: string]: T }, key: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;

export class Lexer {
  private source: string;
  private position: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokens: Token[] = [];

  constructor(source: string) {
    this.source = source;
  }

  private current(): string {
    return this.source.charAt(this.position);
  }

  private advance(): string {
    const char = this.current();
    if (char === '\n') {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    this.position++;
    return char;
  }

  private readWhile(pattern: RegExp): string {
    let value = '';
    while (this.current() && pattern.test(this.current())) {
      value += this.advance();
    }
    return value;
  }

  private readString(): string {
    const { line, column } = this;
    const quote = this.advance();
    let value = '';

    while (this.current() !== quote) {
      if (!this.current() || this.current() === '\n') {
        throw new CompileError(
          `Text is missing its closing ${quote} at line ${line}, column ${column}`,
          'unterminated-string',
          line,
          column
        );
      }
      const char = this.advance();
      if (char === '\\' && this.current()) {
        const escaped = this.advance();
        value += lookup(ESCAPES, escaped) ?? escaped;
      } else {
        value += char;
      }
    }

    this.advance();
    return value;
  }

  private readNumber(): string {
    let value = this.readWhile(/[0-9]/);
    if (
      this.current() === '.' &&
      /[0-9]/.test(this.source.charAt(this.position + 1))
    ) {
      value += this.advance() + this.readWhile(/[0-9]/);
    }
    return value;
  }

  /** Read one token's text and report what it is. */
  private readToken(): Pick<Token, 'type' | 'value' | 'keyword'> {
    const char = this.current();

    if (char === '"' || char === "'") {
      return { type: 'STRING', value: this.readString() };
    }

    if (/[0-9]/.test(char)) {
      return { type: 'NUMBER', value: this.readNumber() };
    }

    if (/[\u0D00-\u0D7Fa-zA-Z_]/.test(char)) {
      const value = normalizeWord(
        this.readWhile(/[\u0D00-\u0D7F\w\u200C\u200D]/)
      );
      const keyword = lookup(MALAYALAM_KEYWORDS, value) ?? value;
      const type = lookup(KEYWORD_TOKEN_MAP, keyword);
      return type
        ? { type, value, keyword }
        : { type: 'IDENTIFIER', value };
    }

    for (const length of [2, 1]) {
      const operator = this.source.slice(
        this.position,
        this.position + length
      );
      const type = lookup(OPERATORS, operator);
      if (type) {
        for (let i = 0; i < length; i++) this.advance();
        return { type, value: operator };
      }
    }

    throw new CompileError(
      `Unexpected character '${char}' at line ${this.line}, column ${this.column}`,
      'unexpected-character',
      this.line,
      this.column,
      undefined,
      char
    );
  }

  tokenize(): Token[] {
    for (;;) {
      this.readWhile(/\s/);

      if (this.source.startsWith('//', this.position)) {
        this.readWhile(/[^\n]/);
        continue;
      }

      const { line, column, position: start } = this;
      if (start >= this.source.length) {
        this.tokens.push({ type: 'EOF', value: '', line, column, start, end: start });
        return this.tokens;
      }

      const token = this.readToken();
      this.tokens.push({ ...token, line, column, start, end: this.position });
    }
  }
}
