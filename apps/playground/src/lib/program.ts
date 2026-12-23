import { Compiler, KEYWORDS, type CompileResult, type Script } from '@malayalamlang/core';
import { explainCompileError, explainRuntimeError, type Problem } from './errorHelp';

export type LineKind = 'log' | 'error' | 'warn' | 'info';

export interface OutputLine {
  kind: LineKind;
  text: string;
}

export interface Compiled extends CompileResult {
  problem?: Problem;
}

export interface RunResult {
  lines: OutputLine[];
  problem?: Problem;
  stopped: boolean;
  ms: number;
}

/** Extra commands a game gives to the programs it runs. */
export interface World {
  /** Wraps the compiled JavaScript with code that defines the commands. */
  wrap: (js: string) => string;
  /** Names of the commands, offered when one is misspelt. */
  words: string[];
}

const TIME_LIMIT_MS = 5000;
const LINE_LIMIT = 1000;

export function compile(source: string): Compiled {
  const result = new Compiler().compile(source);
  return result.success
    ? result
    : { ...result, problem: explainCompileError(result, source) };
}

/** The script a program's keywords are written in, if it has any. */
export function scriptOf(compiled: Compiled): Script | undefined {
  const first = compiled.tokens?.find((t) => t.keyword);
  return first && (/[a-z]/i.test(first.value) ? 'manglish' : 'malayalam');
}

/** The set of concepts (`if`, `while`, …) a program uses. */
export function conceptsUsed(compiled: Compiled): string[] {
  const known = KEYWORDS.map((k) => k.js);
  return (compiled.tokens ?? [])
    .map((t) => t.keyword ?? '')
    .filter((k) => known.indexOf(k) !== -1);
}

// Programs run in a worker so an endless loop can be stopped and never freezes
// the page.
const WORKER_SOURCE = `
onmessage = (event) => {
  let lines = [], count = 0, last = Date.now();
  const flush = () => {
    if (lines.length) postMessage({ type: 'lines', lines });
    lines = []; last = Date.now();
  };
  const format = (value) => {
    if (typeof value !== 'object' || value === null) return String(value);
    try { return JSON.stringify(value); } catch { return String(value); }
  };
  const printer = (kind) => (...args) => {
    if (count++ >= ${LINE_LIMIT}) throw new RangeError('too-much-output');
    lines.push({ kind, text: args.map(format).join(' ') });
    if (lines.length >= 100 || Date.now() - last > 100) flush();
  };
  const console = { log: printer('log'), error: printer('error'), warn: printer('warn'), info: printer('info') };
  try {
    new Function('console', event.data)(console);
    flush();
    postMessage({ type: 'done' });
  } catch (error) {
    flush();
    postMessage({ type: 'failed', name: error?.name ?? 'Error', message: error?.message ?? String(error) });
  }
};`;

export function runCompiled(
  compiled: Compiled,
  onLines: (lines: OutputLine[]) => void,
  world?: World
): { finished: Promise<RunResult>; stop: () => void } {
  const url = URL.createObjectURL(
    new Blob([WORKER_SOURCE], { type: 'text/javascript' })
  );
  const worker = new Worker(url);
  const startedAt = performance.now();
  const lines: OutputLine[] = [];
  let finish: (end: { problem?: Problem; stopped?: boolean }) => void = () => {};

  const finished = new Promise<RunResult>((resolve) => {
    finish = ({ problem, stopped = false }) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ lines, problem, stopped, ms: performance.now() - startedAt });
    };
  });

  const fail = (name: string, message: string) =>
    finish({ problem: explainRuntimeError(name, message, compiled, world?.words) });
  const timer = setTimeout(() => fail('Timeout', 'timeout'), TIME_LIMIT_MS);

  worker.onmessage = ({ data }) => {
    if (data.type === 'lines') {
      lines.push(...data.lines);
      onLines(data.lines);
    } else if (data.type === 'done') {
      finish({});
    } else {
      fail(data.name, data.message);
    }
  };
  worker.onerror = (event) => fail('Error', event.message);
  worker.postMessage(world ? world.wrap(compiled.code ?? '') : compiled.code);

  return { finished, stop: () => finish({ stopped: true }) };
}
