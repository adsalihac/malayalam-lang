import { CompileError } from './errors.js';
import { Token, TokenType } from './lexer.js';
import * as AST from './ast.js';

export class Parser {
  private tokens: Token[];
  private current: number = 0;
  private loopDepth: number = 0;
  private blockDepth: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private currentToken(): Token {
    if (this.current >= this.tokens.length) {
      return this.tokens[this.tokens.length - 1];
    }
    return this.tokens[this.current];
  }

  private peekToken(offset: number = 1): Token {
    const index = this.current + offset;
    if (index >= this.tokens.length) {
      return this.tokens[this.tokens.length - 1];
    }
    return this.tokens[index];
  }

  private advance(): Token {
    const token = this.currentToken();
    if (token.type !== 'EOF') {
      this.current++;
    }
    return token;
  }

  private expect(type: TokenType): Token {
    const token = this.currentToken();
    if (token.type !== type) {
      throw new CompileError(
        `Expected ${type} but got ${token.type} at line ${token.line}, column ${token.column}`,
        'expected-token',
        token.line,
        token.column,
        type,
        token.type
      );
    }
    return this.advance();
  }

  private match(...types: TokenType[]): boolean {
    return types.includes(this.currentToken().type);
  }

  private consume(type: TokenType): boolean {
    if (this.match(type)) {
      this.advance();
      return true;
    }
    return false;
  }

  parse(): AST.Program {
    const body: AST.Statement[] = [];

    while (!this.match('EOF')) {
      const stmt = this.parseStatement();
      if (stmt) {
        body.push(stmt);
      }
    }

    return {
      type: 'Program',
      body,
    };
  }

  private parseStatement(): AST.Statement | null {
    // Skip semicolons
    while (this.consume('SEMICOLON')) {
      // Continue
    }

    // Each statement remembers the line it starts on, for tools that step
    // through a program.
    const { line } = this.currentToken();
    const stmt = this.parseStatementBody();
    if (stmt) stmt.line = line;
    return stmt;
  }

  private parseStatementBody(): AST.Statement | null {

    // Nothing left after a trailing semicolon
    if (this.match('EOF') || (this.blockDepth > 0 && this.match('RBRACE'))) {
      return null;
    }

    if (this.match('FUNCTION')) {
      return this.parseFunctionDeclaration();
    }

    if (this.match('IF')) {
      return this.parseIfStatement();
    }

    if (this.match('WHILE')) {
      return this.parseWhileStatement();
    }

    if (this.match('FOR')) {
      return this.parseForStatement();
    }

    if (this.match('RETURN')) {
      return this.parseReturnStatement();
    }

    if (this.match('BREAK', 'CONTINUE')) {
      const token = this.advance();
      if (this.loopDepth === 0) {
        throw new CompileError(
          `'${token.value}' only works inside a loop, at line ${token.line}, column ${token.column}`,
          'outside-loop',
          token.line,
          token.column,
          undefined,
          token.value
        );
      }
      this.consume('SEMICOLON');
      return {
        type: token.type === 'BREAK' ? 'BreakStatement' : 'ContinueStatement',
      };
    }

    if (this.match('LBRACE')) {
      return this.parseBlockStatement();
    }

    // Variable declaration (assignment)
    if (this.match('IDENTIFIER')) {
      // Look ahead for variable declaration (no assignment)
      if (
        this.peekToken().type === 'EQUALS' ||
        this.peekToken().type === 'SEMICOLON' ||
        this.peekToken().type === 'RBRACE' ||
        this.peekToken().type === 'EOF'
      ) {
        const id = this.advance().value;
        let init: AST.Expression | null = null;

        if (this.consume('EQUALS')) {
          init = this.parseExpression();
        }

        this.consume('SEMICOLON');

        return {
          type: 'VariableDeclaration',
          id,
          init,
        } as AST.VariableDeclaration;
      }
    }

    // Expression statement
    const expr = this.parseExpression();
    this.consume('SEMICOLON');

    return {
      type: 'ExpressionStatement',
      expression: expr,
    } as AST.ExpressionStatement;
  }

  private parseFunctionDeclaration(): AST.FunctionDeclaration {
    this.expect('FUNCTION');
    const id = this.expect('IDENTIFIER').value;

    this.expect('LPAREN');
    const params: string[] = [];

    while (!this.match('RPAREN')) {
      params.push(this.expect('IDENTIFIER').value);
      if (!this.match('RPAREN')) {
        this.expect('COMMA');
      }
    }

    this.expect('RPAREN');

    // A loop around the function does not make `break` valid inside it.
    const outerLoopDepth = this.loopDepth;
    this.loopDepth = 0;
    const body = this.parseBlockStatement();
    this.loopDepth = outerLoopDepth;

    return {
      type: 'FunctionDeclaration',
      id,
      params,
      body,
    };
  }

  private parseIfStatement(): AST.IfStatement {
    this.expect('IF');
    this.expect('LPAREN');
    const test = this.parseExpression();
    this.expect('RPAREN');

    const consequent = this.parseBlockStatement();

    let alternate: AST.BlockStatement | null = null;
    if (this.consume('ELSE')) {
      if (this.match('IF')) {
        // else if - wrap in block
        const ifStmt = this.parseIfStatement();
        alternate = {
          type: 'BlockStatement',
          body: [ifStmt],
        };
      } else {
        alternate = this.parseBlockStatement();
      }
    }

    return {
      type: 'IfStatement',
      test,
      consequent,
      alternate,
    };
  }

  private parseWhileStatement(): AST.WhileStatement {
    this.expect('WHILE');
    this.expect('LPAREN');
    const test = this.parseExpression();
    this.expect('RPAREN');

    const body = this.parseLoopBody();

    return {
      type: 'WhileStatement',
      test,
      body,
    };
  }

  private parseForStatement(): AST.ForStatement {
    this.expect('FOR');
    this.expect('LPAREN');

    // Parse init
    let init: AST.VariableDeclaration | AST.ExpressionStatement | null = null;

    if (!this.match('SEMICOLON')) {
      if (this.match('IDENTIFIER') && this.peekToken().type === 'EQUALS') {
        const id = this.advance().value;
        this.expect('EQUALS');
        const initExpr = this.parseExpression();
        init = {
          type: 'VariableDeclaration',
          id,
          init: initExpr,
        } as AST.VariableDeclaration;
      } else {
        init = {
          type: 'ExpressionStatement',
          expression: this.parseExpression(),
        } as AST.ExpressionStatement;
      }
    }

    this.expect('SEMICOLON');

    // Parse test
    let test: AST.Expression | null = null;
    if (!this.match('SEMICOLON')) {
      test = this.parseExpression();
    }

    this.expect('SEMICOLON');

    // Parse update
    let update: AST.Expression | null = null;
    if (!this.match('RPAREN')) {
      update = this.parseExpression();
    }

    this.expect('RPAREN');

    const body = this.parseLoopBody();

    return {
      type: 'ForStatement',
      init,
      test,
      update,
      body,
    };
  }

  private parseReturnStatement(): AST.ReturnStatement {
    this.expect('RETURN');

    let argument: AST.Expression | null = null;

    if (!this.match('SEMICOLON', 'RBRACE', 'EOF')) {
      argument = this.parseExpression();
    }

    this.consume('SEMICOLON');

    return {
      type: 'ReturnStatement',
      argument,
    };
  }

  private parseLoopBody(): AST.BlockStatement {
    this.loopDepth++;
    const body = this.parseBlockStatement();
    this.loopDepth--;
    return body;
  }

  private parseBlockStatement(): AST.BlockStatement {
    this.expect('LBRACE');
    this.blockDepth++;

    const body: AST.Statement[] = [];

    while (!this.match('RBRACE') && !this.match('EOF')) {
      const stmt = this.parseStatement();
      if (stmt) {
        body.push(stmt);
      }
    }

    this.expect('RBRACE');
    this.blockDepth--;

    return {
      type: 'BlockStatement',
      body,
    };
  }

  private parseExpression(): AST.Expression {
    return this.parseAssignment();
  }

  private parseAssignment(): AST.Expression {
    const expr = this.parseLogicalOr();

    if (this.match('EQUALS', 'PLUS_EQUALS', 'MINUS_EQUALS')) {
      const token = this.advance();
      const operator = token.value;
      const right = this.parseAssignment();

      if (expr.type !== 'Identifier' && expr.type !== 'MemberExpression') {
        throw this.invalidTarget(token);
      }

      return {
        type: 'AssignmentExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private invalidTarget(token: Token): CompileError {
    return new CompileError(
      `Only a name can be changed with '${token.value}' at line ${token.line}, column ${token.column}`,
      'invalid-target',
      token.line,
      token.column,
      undefined,
      token.value
    );
  }

  private parseLogicalOr(): AST.Expression {
    let expr = this.parseLogicalAnd();

    // അല്ലെങ്കിൽ means both `else` and `or`; inside an expression it is `or`.
    while (this.match('OR', 'ELSE')) {
      this.advance();
      const operator = 'or';
      const right = this.parseLogicalAnd();

      expr = {
        type: 'BinaryExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private parseLogicalAnd(): AST.Expression {
    let expr = this.parseEquality();

    while (this.match('AND')) {
      this.advance();
      const operator = 'and';
      const right = this.parseEquality();

      expr = {
        type: 'BinaryExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private parseEquality(): AST.Expression {
    let expr = this.parseComparison();

    while (this.match('EQ', 'NE')) {
      const operator = this.advance().value;
      const right = this.parseComparison();

      expr = {
        type: 'BinaryExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private parseComparison(): AST.Expression {
    let expr = this.parseAddition();

    while (this.match('LT', 'GT', 'LE', 'GE')) {
      const operator = this.advance().value;
      const right = this.parseAddition();

      expr = {
        type: 'BinaryExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private parseAddition(): AST.Expression {
    let expr = this.parseMultiplication();

    while (this.match('PLUS', 'MINUS')) {
      const operator = this.advance().value;
      const right = this.parseMultiplication();

      expr = {
        type: 'BinaryExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private parseMultiplication(): AST.Expression {
    let expr = this.parseUnary();

    while (this.match('MULTIPLY', 'DIVIDE', 'MODULO')) {
      const operator = this.advance().value;
      const right = this.parseUnary();

      expr = {
        type: 'BinaryExpression',
        operator,
        left: expr,
        right,
      };
    }

    return expr;
  }

  private parseUnary(): AST.Expression {
    if (this.match('NOT', 'MINUS', 'TYPEOF')) {
      const token = this.advance();
      const operator = token.keyword ?? (token.type === 'NOT' ? 'not' : '-');
      const argument = this.parseUnary();

      return {
        type: 'UnaryExpression',
        operator,
        argument,
        prefix: true,
      };
    }

    if (this.match('INCREMENT', 'DECREMENT')) {
      const operator = this.advance().value;
      const argument = this.expect('IDENTIFIER');

      return {
        type: 'UpdateExpression',
        operator,
        argument: {
          type: 'Identifier',
          name: argument.value,
        },
        prefix: true,
      };
    }

    return this.parsePostfix();
  }

  private parsePostfix(): AST.Expression {
    let expr = this.parsePrimary();

    for (;;) {
      // A bracket on a new line starts a new statement.
      const sameLine =
        this.currentToken().line === this.tokens[this.current - 1].line;

      if (this.match('LPAREN') && sameLine) {
        this.advance();
        const args: AST.Expression[] = [];

        while (!this.match('RPAREN')) {
          args.push(this.parseExpression());
          if (!this.match('RPAREN')) {
            this.expect('COMMA');
          }
        }

        this.expect('RPAREN');

        expr = {
          type: 'CallExpression',
          callee: expr,
          arguments: args,
        };
      } else if (this.match('LBRACKET') && sameLine) {
        this.advance();
        const property = this.parseExpression();
        this.expect('RBRACKET');
        expr = {
          type: 'MemberExpression',
          object: expr,
          property,
          computed: true,
        };
      } else if (this.match('DOT')) {
        this.advance();
        const name = this.expect('IDENTIFIER').value;
        expr = {
          type: 'MemberExpression',
          object: expr,
          property: { type: 'Identifier', name },
          computed: false,
        };
      } else if (this.match('INCREMENT', 'DECREMENT') && sameLine) {
        const token = this.advance();
        const operator = token.value;

        if (expr.type !== 'Identifier' && expr.type !== 'MemberExpression') {
          throw this.invalidTarget(token);
        }

        expr = {
          type: 'UpdateExpression',
          operator,
          argument: expr,
          prefix: false,
        };
      } else {
        break;
      }
    }

    return expr;
  }

  private parsePrimary(): AST.Expression {
    if (this.match('TRUE')) {
      this.advance();
      return {
        type: 'Literal',
        value: true,
        raw: 'true',
      };
    }

    if (this.match('FALSE')) {
      this.advance();
      return {
        type: 'Literal',
        value: false,
        raw: 'false',
      };
    }

    if (this.match('NULL')) {
      this.advance();
      return {
        type: 'Literal',
        value: null,
        raw: 'null',
      };
    }

    if (this.match('UNDEFINED')) {
      this.advance();
      return {
        type: 'Literal',
        value: undefined,
        raw: 'undefined',
      };
    }

    if (this.match('LBRACKET')) {
      this.advance();
      const elements: AST.Expression[] = [];
      while (!this.match('RBRACKET')) {
        elements.push(this.parseExpression());
        if (!this.match('RBRACKET')) {
          this.expect('COMMA');
        }
      }
      this.expect('RBRACKET');
      return { type: 'ArrayExpression', elements };
    }

    if (this.match('NUMBER')) {
      const token = this.advance();
      const value = parseFloat(token.value);
      return {
        type: 'Literal',
        value,
        raw: token.value,
      };
    }

    if (this.match('STRING')) {
      const token = this.advance();
      return {
        type: 'Literal',
        value: token.value,
        raw: JSON.stringify(token.value),
      };
    }

    if (this.match('IDENTIFIER')) {
      const token = this.advance();
      return {
        type: 'Identifier',
        name: token.value,
      };
    }

    if (this.match('PRINT')) {
      this.advance();
      return {
        type: 'Identifier',
        name: 'console.log',
      };
    }

    if (this.match('LPAREN')) {
      this.advance();
      const expr = this.parseExpression();
      this.expect('RPAREN');
      return expr;
    }

    const token = this.currentToken();
    throw new CompileError(
      `Unexpected token ${token.type} at line ${token.line}, column ${token.column}`,
      'unexpected-token',
      token.line,
      token.column,
      undefined,
      token.type
    );
  }
}
