export type ErrorCode =
  | 'unexpected-character'
  | 'unterminated-string'
  | 'expected-token'
  | 'unexpected-token'
  | 'invalid-target'
  | 'outside-loop';

/** A problem in the source program, with the place it was found. */
export class CompileError extends Error {
  constructor(
    message: string,
    readonly code: ErrorCode,
    readonly line: number,
    readonly column: number,
    /** Token type the parser needed, for `expected-token`. */
    readonly expected?: string,
    /** Token type or character it found instead. */
    readonly found?: string
  ) {
    super(message);
    this.name = 'CompileError';
  }
}
