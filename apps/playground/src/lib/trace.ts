import { Compiler, type AST } from '@malayalamlang/core';
import { ASK } from './words';

/** A named value the program is carrying at one moment. */
export interface Carried {
  name: string;
  value: string;
  /** What it held before this step, if this step changed it. */
  was?: string;
  /** True when this step created it. */
  fresh?: boolean;
}

/** What the program had done just after one line ran. */
export interface TraceStep {
  line: number;
  /** A plain sentence about what the line did. */
  note: string;
  carried: Carried[];
  /** How many lines of output had been shown by then. */
  shown: number;
}

export interface Trace {
  steps: TraceStep[];
  output: string[];
  /** Why there are no more steps. */
  end: 'finished' | 'too-long' | 'failed';
  /** Set when the program does not compile or broke while running. */
  problem?: string;
}

export const STEP_LIMIT = 400;

const MATH = ['abs', 'max', 'min', 'round', 'floor', 'ceil', 'pow', 'sqrt'];
const METHODS = ['substring', 'toUpperCase', 'toLowerCase'];

type Value = unknown;

class Env {
  private readonly values = new Map<string, Value>();
  constructor(readonly parent?: Env) {}

  find(name: string): Env | undefined {
    return this.values.has(name) ? this : this.parent?.find(name);
  }
  get(name: string): Value {
    return this.values.get(name);
  }
  set(name: string, value: Value) {
    this.values.set(name, value);
  }
  /** Own names first, so a function's own bags come before the bus's. */
  entries(): [string, Value][] {
    return Array.from(this.values.entries()).concat(this.parent?.entries() ?? []);
  }
}

class Signal {
  constructor(readonly kind: 'break' | 'continue' | 'return', readonly value?: Value) {}
}
class TooLong extends Error {}

export function show(value: Value): string {
  if (typeof value === 'string') return value;
  if (typeof value !== 'object' || value === null) return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** How a value reads on a luggage tag: text keeps its quote marks, a list is counted. */
export function tag(value: Value): string {
  if (typeof value === 'string') return `"${value}"`;
  if (Array.isArray(value)) return `list of ${value.length}`;
  return show(value);
}

/**
 * Runs a program one line at a time and records what each line did. It follows
 * the same rules as the compiled JavaScript, but gives up after a fixed number
 * of steps, so an endless loop cannot hang the page.
 */
/** `answers` are what to reply when the program asks a question; with none left it gets an empty answer. */
export function trace(source: string, limit = STEP_LIMIT, answers: string[] = []): Trace {
  let asked = 0;
  const compiled = new Compiler().compile(source);
  if (!compiled.success || !compiled.ast) {
    return { steps: [], output: [], end: 'failed', problem: compiled.error ?? 'The program has a mistake.' };
  }

  const steps: TraceStep[] = [];
  const output: string[] = [];
  let before = new Map<string, string>();

  const record = (line: number | undefined, env: Env, note: string) => {
    if (steps.length >= limit) throw new TooLong();
    const now = new Map<string, string>();
    const carried: Carried[] = [];
    for (const [name, value] of env.entries()) {
      if (typeof value === 'function' || now.has(name)) continue;
      const text = tag(value);
      now.set(name, text);
      const old = before.get(name);
      carried.push({ name, value: text, ...(old === undefined ? { fresh: true } : old !== text ? { was: old } : {}) });
    }
    before = now;
    steps.push({ line: line ?? 1, note, carried, shown: output.length });
  };

  const assign = (target: AST.Identifier | AST.MemberExpression, value: Value, env: Env) => {
    if (target.type === 'Identifier') (env.find(target.name) ?? env).set(target.name, value);
    else (evaluate(target.object, env) as Record<string, Value>)[key(target, env)] = value;
  };

  const key = (expr: AST.MemberExpression, env: Env): string =>
    expr.computed ? String(evaluate(expr.property, env)) : (expr.property as AST.Identifier).name;

  const lookup = (name: string, env: Env): Value => {
    const home = env.find(name);
    if (home) return home.get(name);
    if (MATH.indexOf(name) !== -1) return (Math as unknown as Record<string, Value>)[name];
    throw new ReferenceError(`${name} is not defined`);
  };

  function evaluate(expr: AST.Expression, env: Env): Value {
    switch (expr.type) {
      case 'Literal':
        return expr.value;
      case 'Identifier':
        return lookup(expr.name, env);
      case 'ArrayExpression':
        return expr.elements.map((e) => evaluate(e, env));
      case 'MemberExpression': {
        const object = evaluate(expr.object, env) as Record<string, Value>;
        return object[key(expr, env)];
      }
      case 'UnaryExpression': {
        const value = evaluate(expr.argument, env);
        if (expr.operator === 'not') return !value;
        if (expr.operator === 'typeof') return typeof value;
        return expr.operator === '-' ? -(value as number) : +(value as number);
      }
      case 'UpdateExpression': {
        const old = Number(evaluate(expr.argument, env));
        const next = expr.operator === '++' ? old + 1 : old - 1;
        assign(expr.argument, next, env);
        return expr.prefix ? next : old;
      }
      case 'AssignmentExpression': {
        const right = evaluate(expr.right, env);
        const value = expr.operator === '=' ? right : binary(expr.operator.slice(0, -1), evaluate(expr.left, env), right);
        assign(expr.left, value, env);
        return value;
      }
      case 'BinaryExpression': {
        const left = evaluate(expr.left, env);
        if (expr.operator === 'and') return left && evaluate(expr.right, env);
        if (expr.operator === 'or') return left || evaluate(expr.right, env);
        return binary(expr.operator, left, evaluate(expr.right, env));
      }
      case 'CallExpression':
        return call(expr, env);
    }
  }

  /* eslint-disable eqeqeq -- the language's == is JavaScript's == */
  function binary(operator: string, l: Value, r: Value): Value {
    const a = l as number;
    const b = r as number;
    switch (operator) {
      case '==': return l == r;
      case '!=': return l != r;
      case '<': return a < b;
      case '>': return a > b;
      case '<=': return a <= b;
      case '>=': return a >= b;
      case '+': return (a as unknown as string) + (b as unknown as string);
      case '-': return a - b;
      case '*': return a * b;
      case '/': return a / b;
      case '%': return a % b;
      default: throw new SyntaxError(`Unknown operator ${operator}`);
    }
  }
  /* eslint-enable eqeqeq */

  function call(expr: AST.CallExpression, env: Env): Value {
    const args = () => expr.arguments.map((a) => evaluate(a, env));
    const { callee } = expr;
    if (callee.type === 'Identifier') {
      const { name } = callee;
      if (name === 'console.log') {
        output.push(args().map(show).join(' '));
        return undefined;
      }
      if (!env.find(name) && (name === ASK.ml || name === ASK.manglish)) {
        const question = show(args()[0] ?? '');
        const answer = answers[asked++] ?? '';
        output.push(question ? `${question} ${answer}` : answer);
        return answer.trim() !== '' && isFinite(Number(answer)) ? Number(answer) : answer;
      }
      if (!env.find(name) && expr.arguments.length > 0) {
        if (name === 'length') return (evaluate(expr.arguments[0], env) as { length: number }).length;
        if (METHODS.indexOf(name) !== -1) {
          const [first, ...rest] = args();
          return (first as Record<string, (...a: Value[]) => Value>)[name](...rest);
        }
      }
    }
    if (callee.type === 'MemberExpression') {
      const object = evaluate(callee.object, env) as Record<string, Value>;
      const method = object[key(callee, env)];
      if (typeof method !== 'function') throw new TypeError(`${key(callee, env)} is not a function`);
      return (method as (...a: Value[]) => Value).apply(object, args());
    }
    const fn = evaluate(callee, env);
    if (typeof fn !== 'function') throw new TypeError(`${callee.type === 'Identifier' ? callee.name : 'That'} is not a function`);
    return (fn as (...a: Value[]) => Value)(...args());
  }

  /** Runs the statements of a block; a signal means a loop or function must react. */
  function block(body: AST.Statement[], env: Env): Signal | undefined {
    for (const stmt of body) {
      if (stmt.type === 'FunctionDeclaration') declare(stmt, env);
    }
    for (const stmt of body) {
      const signal = statement(stmt, env);
      if (signal) return signal;
    }
    return undefined;
  }

  function declare(stmt: AST.FunctionDeclaration, env: Env) {
    env.set(stmt.id, (...args: Value[]) => {
      const local = new Env(env);
      stmt.params.forEach((param, i) => local.set(param, args[i]));
      const signal = block(stmt.body.body, local);
      // The caller's bags are the ones on show again.
      before = new Map();
      return signal?.kind === 'return' ? signal.value : undefined;
    });
  }

  const truth = (value: Value, yes: string, no: string) => (value ? yes : no);

  function loop(stmt: AST.WhileStatement | AST.ForStatement, env: Env): Signal | undefined {
    for (let round = 1; ; round++) {
      const test = stmt.test ? evaluate(stmt.test, env) : true;
      record(stmt.line, env, truth(test, round === 1 ? 'The test is true, so the lines inside run.' : `Still true, so round ${round} starts.`, 'The test is false now, so the loop ends.'));
      if (!test) return undefined;
      const signal = block(stmt.body.body, new Env(env));
      if (signal?.kind === 'break') return undefined;
      if (signal?.kind === 'return') return signal;
      if (stmt.type === 'ForStatement' && stmt.update) evaluate(stmt.update, env);
    }
  }

  function statement(stmt: AST.Statement, env: Env): Signal | undefined {
    switch (stmt.type) {
      case 'FunctionDeclaration':
        record(stmt.line, env, `Remembers how to do ${stmt.id}. Nothing inside runs until it is called.`);
        return undefined;
      case 'VariableDeclaration': {
        const value = stmt.init ? evaluate(stmt.init, env) : undefined;
        const home = env.find(stmt.id);
        const old = home ? tag(home.get(stmt.id)) : undefined;
        (home ?? env).set(stmt.id, value);
        record(stmt.line, env, old === undefined ? `A new bag: ${stmt.id} holds ${tag(value)}.` : old === tag(value) ? `${stmt.id} stays ${old}.` : `${stmt.id} went from ${old} to ${tag(value)}.`);
        return undefined;
      }
      case 'ExpressionStatement': {
        const shown = output.length;
        evaluate(stmt.expression, env);
        record(stmt.line, env, output.length > shown ? `Shows ${output.slice(shown).join(', then ')}.` : 'This line changed what the bags hold.');
        return undefined;
      }
      case 'IfStatement': {
        const test = evaluate(stmt.test, env);
        record(stmt.line, env, truth(test, 'The test is true, so the lines inside run.', stmt.alternate ? 'The test is false, so the other lines run.' : 'The test is false, so the lines inside are skipped.'));
        const branch = test ? stmt.consequent : stmt.alternate;
        return branch ? block(branch.body, new Env(env)) : undefined;
      }
      case 'WhileStatement':
        return loop(stmt, env);
      case 'ForStatement': {
        const inner = new Env(env);
        if (stmt.init?.type === 'VariableDeclaration') inner.set(stmt.init.id, stmt.init.init ? evaluate(stmt.init.init, inner) : undefined);
        else if (stmt.init) evaluate(stmt.init.expression, inner);
        return loop(stmt, inner);
      }
      case 'ReturnStatement': {
        const value = stmt.argument ? evaluate(stmt.argument, env) : undefined;
        record(stmt.line, env, stmt.argument ? `Hands back ${tag(value)}.` : 'Goes back to where it was called.');
        return new Signal('return', value);
      }
      case 'BreakStatement':
        record(stmt.line, env, 'Leaves the loop straight away.');
        return new Signal('break');
      case 'ContinueStatement':
        record(stmt.line, env, 'Skips to the next round of the loop.');
        return new Signal('continue');
      case 'BlockStatement':
        return block(stmt.body, new Env(env));
    }
  }

  try {
    block(compiled.ast.body, new Env());
    return { steps, output, end: 'finished' };
  } catch (error) {
    if (error instanceof TooLong) return { steps, output, end: 'too-long' };
    return { steps, output, end: 'failed', problem: error instanceof Error ? error.message : String(error) };
  }
}
