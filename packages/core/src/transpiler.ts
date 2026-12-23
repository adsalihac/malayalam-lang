import * as AST from './ast.js';
import { Scope } from './scope.js';

/** Built-in functions that exist as a plain JavaScript function. */
const MATH_BUILTINS = new Set([
  'abs',
  'max',
  'min',
  'round',
  'floor',
  'ceil',
  'pow',
  'sqrt',
]);

/** Built-in functions that become a method on their first argument. */
const METHOD_BUILTINS = new Set(['substring', 'toUpperCase', 'toLowerCase']);

/** Words that are fine as names here but reserved in JavaScript. */
const RESERVED = new Set(
  (
    'arguments await case catch class console const debugger default delete do ' +
    'enum eval export extends finally implements import in instanceof ' +
    'interface let new package private protected public static super switch ' +
    'this throw try var void with yield'
  ).split(' ')
);

const BINARY_OPERATORS: Record<string, { js: string; precedence: number }> = {
  or: { js: '||', precedence: 1 },
  and: { js: '&&', precedence: 2 },
  '==': { js: '==', precedence: 3 },
  '!=': { js: '!=', precedence: 3 },
  '<': { js: '<', precedence: 4 },
  '>': { js: '>', precedence: 4 },
  '<=': { js: '<=', precedence: 4 },
  '>=': { js: '>=', precedence: 4 },
  '+': { js: '+', precedence: 5 },
  '-': { js: '-', precedence: 5 },
  '*': { js: '*', precedence: 6 },
  '/': { js: '/', precedence: 6 },
  '%': { js: '%', precedence: 6 },
};

const UNARY_PRECEDENCE = 7;
const POSTFIX_PRECEDENCE = 8;

function precedenceOf(expr: AST.Expression): number {
  switch (expr.type) {
    case 'AssignmentExpression':
      return 0;
    case 'BinaryExpression':
      return BINARY_OPERATORS[expr.operator].precedence;
    case 'UnaryExpression':
    case 'UpdateExpression':
      return UNARY_PRECEDENCE;
    default:
      return POSTFIX_PRECEDENCE + 1;
  }
}

export class Transpiler {
  private indentLevel: number = 0;
  private scope: Scope = new Scope([]);

  transpile(program: AST.Program): string {
    this.scope = new Scope(program.body);
    return [
      ...this.hoistedDeclarations(),
      ...program.body.map((stmt) => this.statement(stmt)),
    ]
      .filter((s) => s !== '')
      .join('\n\n');
  }

  private indent(): string {
    return '  '.repeat(this.indentLevel);
  }

  private hoistedDeclarations(): string[] {
    const names = this.scope.hoisted.map((n) => this.name(n));
    return names.length ? [`${this.indent()}let ${names.join(', ')};`] : [];
  }

  private statement(stmt: AST.Statement): string {
    const indent = this.indent();
    switch (stmt.type) {
      case 'ExpressionStatement':
        return `${indent}${this.expression(stmt.expression)};`;
      case 'VariableDeclaration': {
        const keyword = this.scope.declares(stmt) ? 'let ' : '';
        const init = stmt.init ? ` = ${this.expression(stmt.init)}` : '';
        return `${indent}${keyword}${this.name(stmt.id)}${init};`;
      }
      case 'FunctionDeclaration':
        return this.functionDeclaration(stmt);
      case 'IfStatement': {
        const test = this.expression(stmt.test);
        const consequent = this.block(stmt.consequent);
        const alternate = stmt.alternate
          ? ` else ${this.block(stmt.alternate)}`
          : '';
        return `${indent}if (${test}) ${consequent}${alternate}`;
      }
      case 'WhileStatement':
        return `${indent}while (${this.expression(stmt.test)}) ${this.block(stmt.body)}`;
      case 'ForStatement':
        return this.forStatement(stmt);
      case 'ReturnStatement':
        return stmt.argument
          ? `${indent}return ${this.expression(stmt.argument)};`
          : `${indent}return;`;
      case 'BreakStatement':
        return `${indent}break;`;
      case 'ContinueStatement':
        return `${indent}continue;`;
      case 'BlockStatement':
        return indent + this.block(stmt);
    }
  }

  private functionDeclaration(stmt: AST.FunctionDeclaration): string {
    const outer = this.scope;
    this.scope = new Scope(stmt.body.body, stmt.params, outer);
    const params = stmt.params.map((p) => this.name(p)).join(', ');
    const body = this.block(stmt.body, true);
    this.scope = outer;
    return `${this.indent()}function ${this.name(stmt.id)}(${params}) ${body}`;
  }

  private forStatement(stmt: AST.ForStatement): string {
    let init = '';
    if (stmt.init?.type === 'VariableDeclaration') {
      init = `let ${this.name(stmt.init.id)}`;
      if (stmt.init.init) init += ` = ${this.expression(stmt.init.init)}`;
    } else if (stmt.init) {
      init = this.expression(stmt.init.expression);
    }
    const test = stmt.test ? this.expression(stmt.test) : '';
    const update = stmt.update ? this.expression(stmt.update) : '';
    return `${this.indent()}for (${init}; ${test}; ${update}) ${this.block(stmt.body)}`;
  }

  /** A block in braces, starting on the current line. */
  private block(stmt: AST.BlockStatement, isFunctionBody = false): string {
    this.indentLevel++;
    const lines = [
      ...(isFunctionBody ? this.hoistedDeclarations() : []),
      ...stmt.body.map((s) => this.statement(s)),
    ];
    this.indentLevel--;
    return ['{', ...lines, `${this.indent()}}`].join('\n');
  }

  private name(name: string): string {
    return RESERVED.has(name) ? `${name}_` : name;
  }

  /** Transpile, adding brackets if the result would otherwise be misread. */
  private operand(expr: AST.Expression, minPrecedence: number): string {
    const code = this.expression(expr);
    return precedenceOf(expr) < minPrecedence ? `(${code})` : code;
  }

  private expression(expr: AST.Expression): string {
    switch (expr.type) {
      case 'Identifier':
        if (expr.name === 'console.log') return expr.name;
        return this.isBuiltin(expr.name, MATH_BUILTINS)
          ? `Math.${expr.name}`
          : this.name(expr.name);
      case 'Literal':
        return typeof expr.value === 'string'
          ? JSON.stringify(expr.value)
          : String(expr.value);
      case 'ArrayExpression':
        return `[${this.list(expr.elements)}]`;
      case 'BinaryExpression': {
        const { js, precedence } = BINARY_OPERATORS[expr.operator];
        const left = this.operand(expr.left, precedence);
        const right = this.operand(expr.right, precedence + 1);
        return `${left} ${js} ${right}`;
      }
      case 'UnaryExpression': {
        const operators: Record<string, string> = { not: '!', typeof: 'typeof ' };
        const operator = operators[expr.operator] ?? expr.operator;
        // `- -x` must not become the decrement operator `--x`.
        const minimum =
          operator === '-' ? UNARY_PRECEDENCE + 1 : UNARY_PRECEDENCE;
        return operator + this.operand(expr.argument, minimum);
      }
      case 'UpdateExpression': {
        const target = this.expression(expr.argument);
        return expr.prefix ? expr.operator + target : target + expr.operator;
      }
      case 'AssignmentExpression':
        return `${this.expression(expr.left)} ${expr.operator} ${this.expression(expr.right)}`;
      case 'MemberExpression':
        return this.member(expr);
      case 'CallExpression':
        return this.call(expr);
    }
  }

  private member(expr: AST.MemberExpression): string {
    const object = this.object(expr.object);
    if (expr.computed) return `${object}[${this.expression(expr.property)}]`;
    return `${object}.${(expr.property as AST.Identifier).name}`;
  }

  private object(expr: AST.Expression): string {
    const isNumber = expr.type === 'Literal' && typeof expr.value === 'number';
    const code = this.operand(expr, POSTFIX_PRECEDENCE);
    return isNumber ? `(${code})` : code;
  }

  private call(expr: AST.CallExpression): string {
    const [first, ...rest] = expr.arguments;
    if (expr.callee.type === 'Identifier' && first) {
      const { name } = expr.callee;
      if (name === 'length' && !this.scope.has(name)) {
        return `${this.object(first)}.length`;
      }
      if (this.isBuiltin(name, METHOD_BUILTINS)) {
        return `${this.object(first)}.${name}(${this.list(rest)})`;
      }
    }
    return `${this.operand(expr.callee, POSTFIX_PRECEDENCE)}(${this.list(expr.arguments)})`;
  }

  private list(expressions: AST.Expression[]): string {
    return expressions.map((e) => this.expression(e)).join(', ');
  }

  private isBuiltin(name: string, builtins: Set<string>): boolean {
    return builtins.has(name) && !this.scope.has(name);
  }
}
