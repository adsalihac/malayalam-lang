import * as AST from './ast.js';

/**
 * Works out where each variable must be declared in JavaScript.
 *
 * MalayalamLang has no declaration keyword: the first assignment creates the
 * variable and later ones change it. A variable belongs to the function it is
 * first assigned in, unless an enclosing scope already has that name.
 */
export class Scope {
  /** Names that need a `let` at the top because they first appear in a block. */
  readonly hoisted: string[] = [];
  /** Statements that can carry the `let` themselves. */
  private readonly declaring = new Set<AST.Statement>();
  private readonly names: Set<string>;

  constructor(
    body: AST.Statement[],
    params: string[] = [],
    private readonly parent?: Scope
  ) {
    this.names = new Set(params);
    for (const stmt of body) {
      if (stmt.type === 'FunctionDeclaration') this.names.add(stmt.id);
    }
    for (const stmt of body) this.visitStatement(stmt, true, []);
  }

  has(name: string): boolean {
    return this.names.has(name) || (this.parent?.has(name) ?? false);
  }

  declares(stmt: AST.Statement): boolean {
    return this.declaring.has(stmt);
  }

  private assign(name: string, loopNames: string[], stmt?: AST.Statement) {
    if (loopNames.includes(name) || this.has(name)) return;
    this.names.add(name);
    if (stmt) this.declaring.add(stmt);
    else this.hoisted.push(name);
  }

  private visitStatement(
    stmt: AST.Statement,
    topLevel: boolean,
    loopNames: string[]
  ): void {
    const block = (body: AST.BlockStatement | null, names = loopNames) =>
      body?.body.forEach((s) => this.visitStatement(s, false, names));

    switch (stmt.type) {
      case 'VariableDeclaration':
        this.visitExpression(stmt.init, loopNames);
        this.assign(stmt.id, loopNames, topLevel ? stmt : undefined);
        break;
      case 'ExpressionStatement':
        this.visitExpression(stmt.expression, loopNames);
        break;
      case 'ReturnStatement':
        this.visitExpression(stmt.argument, loopNames);
        break;
      case 'IfStatement':
        this.visitExpression(stmt.test, loopNames);
        block(stmt.consequent);
        block(stmt.alternate);
        break;
      case 'WhileStatement':
        this.visitExpression(stmt.test, loopNames);
        block(stmt.body);
        break;
      case 'ForStatement': {
        // The counter lives in the loop itself: for (let i = 0; ...)
        let names = loopNames;
        if (stmt.init?.type === 'VariableDeclaration') {
          this.visitExpression(stmt.init.init, loopNames);
          names = [...loopNames, stmt.init.id];
        } else if (stmt.init) {
          this.visitExpression(stmt.init.expression, loopNames);
        }
        this.visitExpression(stmt.test, names);
        this.visitExpression(stmt.update, names);
        block(stmt.body, names);
        break;
      }
      case 'BlockStatement':
        block(stmt);
        break;
    }
  }

  private visitExpression(
    expr: AST.Expression | null,
    loopNames: string[]
  ): void {
    if (!expr) return;
    const visit = (e: AST.Expression) => this.visitExpression(e, loopNames);

    switch (expr.type) {
      case 'AssignmentExpression':
        visit(expr.right);
        if (expr.left.type === 'MemberExpression') visit(expr.left);
        else if (expr.operator === '=') this.assign(expr.left.name, loopNames);
        break;
      case 'BinaryExpression':
        visit(expr.left);
        visit(expr.right);
        break;
      case 'UnaryExpression':
        visit(expr.argument);
        break;
      case 'CallExpression':
        visit(expr.callee);
        expr.arguments.forEach(visit);
        break;
      case 'ArrayExpression':
        expr.elements.forEach(visit);
        break;
      case 'MemberExpression':
        visit(expr.object);
        if (expr.computed) visit(expr.property);
        break;
    }
  }
}
