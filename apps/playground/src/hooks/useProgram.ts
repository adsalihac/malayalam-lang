'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  compile,
  runCompiled,
  type Compiled,
  type OutputLine,
  type RunResult,
  type World,
  type Ask,
} from '@/lib/program';
import type { Problem } from '@/lib/errorHelp';

export type RunStatus = 'idle' | 'running' | 'done' | 'failed' | 'stopped';

/** One editable program: its code, its compiled form, and its latest run. */
export function useProgram(initialCode = '', world?: World) {
  const [code, setCode] = useState(initialCode);
  const [compiled, setCompiled] = useState<Compiled>(() => compile(initialCode));
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [status, setStatus] = useState<RunStatus>('idle');
  const [runProblem, setRunProblem] = useState<Problem>();
  const [ms, setMs] = useState(0);
  const [runs, setRuns] = useState(0);
  const stopRef = useRef<(() => void) | null>(null);
  /** The question a running program is waiting on, and how to hand it the answer. */
  const [question, setQuestion] = useState<string>();
  const answerRef = useRef<((answer: string | null) => void) | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);

  const ask = useCallback<Ask>(
    (text) =>
      new Promise((resolve) => {
        answerRef.current = resolve;
        setQuestion(text);
      }),
    []
  );
  const reply = useCallback((answer: string | null) => {
    const resolve = answerRef.current;
    answerRef.current = null;
    setQuestion(undefined);
    if (answer !== null) setAnswers((all) => all.concat(answer));
    resolve?.(answer);
  }, []);
  const codeRef = useRef(code);
  codeRef.current = code;
  const worldRef = useRef(world);
  worldRef.current = world;

  useEffect(() => {
    const timer = setTimeout(() => setCompiled(compile(code)), 250);
    return () => clearTimeout(timer);
  }, [code]);

  useEffect(() => () => stopRef.current?.(), []);

  const stop = useCallback(() => {
    reply(null);
    stopRef.current?.();
  }, [reply]);

  const clear = useCallback(() => {
    reply(null);
    stopRef.current?.();
    setLines([]);
    setRunProblem(undefined);
    setStatus('idle');
  }, [reply]);

  /** Runs the current code, or null if it does not compile. */
  const run = useCallback(
    async (source: string = codeRef.current): Promise<{ result: RunResult; compiled: Compiled } | null> => {
      reply(null);
      stopRef.current?.();
      setAnswers([]);
      const fresh = compile(source);
      setCompiled(fresh);
      setLines([]);
      setRunProblem(undefined);
      if (!fresh.success) {
        setStatus('failed');
        return null;
      }

      setStatus('running');
      setRuns((n) => n + 1);
      const execution = runCompiled(fresh, (more, restart) => setLines((all) => (restart ? more : all.concat(more))), worldRef.current, ask);
      stopRef.current = execution.stop;
      const result = await execution.finished;
      // A newer run has taken over; its state is the one to show.
      if (stopRef.current !== execution.stop) return null;
      stopRef.current = null;

      setMs(result.ms);
      setRunProblem(result.problem);
      if (result.stopped) setStatus('stopped');
      else setStatus(result.problem ? 'failed' : 'done');
      return { result, compiled: fresh };
    },
    [ask, reply]
  );

  return {
    code,
    setCode,
    compiled,
    lines,
    status,
    ms,
    /** How many times it has been run. */
    runs,
    /** What to show the user: a mistake in the code, or in the latest run. */
    problem: compiled.problem ?? runProblem,
    run,
    stop,
    clear,
    /** What the program is asking, while it waits for an answer. */
    question,
    answer: reply as (answer: string) => void,
    /** The answers given in the latest run. */
    answers,
  };
}

export type Program = ReturnType<typeof useProgram>;
