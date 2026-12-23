import { Compiler, KEYWORDS, type CompileResult, type Script } from '@malayalamlang/core';
import { explainCompileError, explainRuntimeError, type Problem } from './errorHelp';
import { ASK } from './words';

/** `ask` is a question the program asked, with the answer it was given. */
export type LineKind = 'log' | 'error' | 'warn' | 'info' | 'ask';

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
  // A question is answered from the answers given so far. When they run out the
  // program stops, and it is run again once the next answer is in.
  const { code, answers } = event.data;
  let asked = 0;
  const ask = (question = '') => {
    const text = String(question);
    if (asked >= answers.length) throw { ask: text };
    const answer = answers[asked++];
    printer('ask')(text ? text + ' ' + answer : answer);
    return answer.trim() !== '' && isFinite(Number(answer)) ? Number(answer) : answer;
  };
  try {
    // Its own function, so the program may reuse these names.
    new Function('console', '${ASK.ml}', '${ASK.manglish}', '(() => {\\n' + code + '\\n})();')(console, ask, ask);
    flush();
    postMessage({ type: 'done' });
  } catch (error) {
    flush();
    if (error && typeof error.ask === 'string') postMessage({ type: 'ask', question: error.ask });
    else postMessage({ type: 'failed', name: error?.name ?? 'Error', message: error?.message ?? String(error) });
  }
};`;

/** Gets an answer from the person at the keyboard, or null if they stopped the program. */
export type Ask = (question: string) => Promise<string | null>;

export function runCompiled(
  compiled: Compiled,
  /** `fresh` means these lines replace what was shown, because the program started over. */
  onLines: (lines: OutputLine[], fresh?: boolean) => void,
  world?: World,
  ask?: Ask
): { finished: Promise<RunResult>; stop: () => void } {
  const url = URL.createObjectURL(
    new Blob([WORKER_SOURCE], { type: 'text/javascript' })
  );
  const source = world ? world.wrap(compiled.code ?? '') : compiled.code;
  const answers: string[] = [];
  const startedAt = performance.now();
  let waited = 0;
  let lines: OutputLine[] = [];
  let worker: Worker | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let ended = false;
  let finish: (end: { problem?: Problem; stopped?: boolean }) => void = () => {};

  const finished = new Promise<RunResult>((resolve) => {
    finish = ({ problem, stopped = false }) => {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      worker?.terminate();
      URL.revokeObjectURL(url);
      resolve({ lines, problem, stopped, ms: performance.now() - startedAt - waited });
    };
  });

  const fail = (name: string, message: string) =>
    finish({ problem: explainRuntimeError(name, message, compiled, world?.words) });

  const launch = () => {
    const running = new Worker(url);
    worker = running;
    timer = setTimeout(() => fail('Timeout', 'timeout'), TIME_LIMIT_MS);
    running.onmessage = ({ data }) => {
      if (ended || worker !== running) return;
      if (data.type === 'lines') {
        lines.push(...data.lines);
        onLines(data.lines);
      } else if (data.type === 'done') {
        finish({});
      } else if (data.type === 'ask') {
        // Thinking time is not running time.
        clearTimeout(timer);
        running.terminate();
        if (!ask) return fail('Error', 'needs-input');
        const since = performance.now();
        void ask(data.question).then((answer) => {
          if (ended) return;
          waited += performance.now() - since;
          if (answer === null) return finish({ stopped: true });
          answers.push(answer);
          lines = [];
          onLines([], true);
          launch();
        });
      } else {
        fail(data.name, data.message);
      }
    };
    running.onerror = (event) => fail('Error', event.message);
    running.postMessage({ code: source, answers });
  };
  launch();

  return { finished, stop: () => finish({ stopped: true }) };
}
