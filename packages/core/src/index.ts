import { CompileError } from './errors.js';
import { Lexer, Token } from './lexer.js';
import { Parser } from './parser.js';
import { Transpiler } from './transpiler.js';
import * as AST from './ast.js';

export { Lexer } from './lexer.js';
export type { Token, TokenType } from './lexer.js';
export { KEYWORDS } from './keywords.js';
export type { Keyword } from './keywords.js';
export { convertScript } from './convert.js';
export type { Script } from './convert.js';
export { CompileError } from './errors.js';
export type { ErrorCode } from './errors.js';
export { Parser } from './parser.js';
export { Transpiler } from './transpiler.js';
export * as AST from './ast.js';

export interface CompileResult {
  success: boolean;
  code?: string;
  ast?: AST.Program;
  tokens?: Token[];
  error?: string;
  /** Where and what the error is, when the source itself is at fault. */
  details?: CompileError;
}

export class Compiler {
  compile(source: string): CompileResult {
    try {
      // Lexical analysis
      const lexer = new Lexer(source);
      const tokens = lexer.tokenize();

      // Parsing
      const parser = new Parser(tokens);
      const ast = parser.parse();

      // Transpilation
      const transpiler = new Transpiler();
      const code = transpiler.transpile(ast);

      return {
        success: true,
        code,
        ast,
        tokens,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        details: error instanceof CompileError ? error : undefined,
      };
    }
  }
}

export default Compiler;
