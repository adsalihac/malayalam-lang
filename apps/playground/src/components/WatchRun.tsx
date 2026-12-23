'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { KiliPicture } from '@/components/art/Crew';
import { LineBus } from '@/components/art/LineBus';
import { RoofRack } from '@/components/art/RoofRack';
import { STEP_LIMIT, trace } from '@/lib/trace';
import { cn } from '@/lib/utils';

/**
 * Steps through a program one line at a time: which line ran, what it did, what
 * each name holds, and what has been printed so far.
 */
const NO_ANSWERS: string[] = [];

export function WatchRun({
  code,
  onLine,
  compact = false,
  answers = NO_ANSWERS,
  className,
}: Readonly<{ code: string; /** What was answered when the program last asked a question. */ answers?: string[]; onLine: (line: number | undefined) => void; /** Shorter, for beside a lesson. */ compact?: boolean; className?: string }>) {
  const run = useMemo(() => trace(code, undefined, answers), [code, answers]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = run.steps.length - 1;
  const step = run.steps[Math.min(at, last)];

  // A changed program starts again from its first line.
  useEffect(() => {
    setAt(0);
    setPlaying(false);
  }, [code]);

  useEffect(() => {
    onLine(step?.line);
  }, [step?.line, onLine]);
  useEffect(() => () => onLine(undefined), [onLine]);

  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setAt((n) => n + 1), 650);
    return () => clearTimeout(timer);
  }, [playing, at, last]);

  if (!step) {
    return (
      <div className={cn('grid place-items-center bg-sky p-8 text-center text-paint', className)}>
        <p className="max-w-[40ch] text-xl">
          {run.problem
            ? 'There is a mistake in the program, so it cannot be stepped through yet. Fix it and the bus will set off.'
            : 'There is nothing to step through yet. Write a line and the bus will set off.'}
        </p>
      </div>
    );
  }

  const atEnd = at >= last;
  const ending =
    run.end === 'too-long'
      ? `That is ${STEP_LIMIT} steps and it is still going. The loop may never end.`
      : run.end === 'failed'
        ? 'The program broke on the next line. Press Run to see why.'
        : 'That was the last line.';

  return (
    <section aria-label="Watch it run" className={cn('flex min-h-0 flex-col bg-sunken', className)}>
      <RoofRack carried={step.carried} small={compact} className={cn('shrink-0', compact ? 'h-[250px]' : 'h-[300px]')} />

      <div className="flex gap-3 bg-sun px-4 py-3 text-paint sm:px-5">
        <KiliPicture className="h-[52px] w-[50px] shrink-0" />
        <p role="status" className="self-center text-lg leading-snug">
          <strong>Line {step.line}.</strong> {step.note} {atEnd && <span className="font-semibold">{ending}</span>}
        </p>
      </div>

      {compact ? (
        <p className="shrink-0 bg-white px-4 py-2 text-[17px] text-paint sm:px-5">
          <strong>Printed so far:</strong>{' '}
          <span lang="ml" className="font-mono">{step.shown === 0 ? 'nothing yet' : run.output.slice(0, step.shown).join(' · ')}</span>
        </p>
      ) : (
      <div className="min-h-[84px] flex-1 overflow-y-auto px-4 py-3 sm:px-5 lg:min-h-0">
        <h3 className="text-[17px] font-bold text-soft">Printed so far</h3>
        {step.shown === 0 ? (
          <p className="text-[17px]">Nothing yet.</p>
        ) : (
          <ol lang="ml" aria-label="Printed so far" className="torn mt-1 max-w-[340px] bg-white px-4 pb-6 pt-2 font-mono text-xl leading-8 text-paint">
            {run.output.slice(0, step.shown).map((line, i) => (
              <li key={i} className="whitespace-pre-wrap break-words">{line || '\u00a0'}</li>
            ))}
          </ol>
        )}
      </div>
      )}

      <div className="board flex shrink-0 flex-wrap items-center gap-2 bg-[#0a1f1b] px-3 py-3 text-white sm:px-4">
        <button type="button" className="button button-ink h-12 w-12 px-0" aria-label="Step back" disabled={at === 0} onClick={() => { setPlaying(false); setAt(at - 1); }}>
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button type="button" className="button h-12 w-12 bg-sun px-0 text-paint [--edge:#b88a00]" aria-label="Next step" disabled={atEnd} onClick={() => { setPlaying(false); setAt(at + 1); }}>
          <ChevronRight className="h-6 w-6" />
        </button>
        <div className="min-w-[150px] flex-1">
          <p className="text-[17px] font-bold">Step {at + 1} of {run.steps.length}</p>
          <div className="relative mt-1 h-[30px] bg-road">
            <span className="absolute inset-x-0 top-[13px] border-t-[3px] border-dashed border-sun/50" />
            <span className="absolute left-0 top-[13px] border-t-[3px] border-sun" style={{ width: `${last ? (at / last) * 100 : 100}%` }} />
            <input
              type="range"
              min={0}
              max={last}
              value={at}
              aria-label="Step"
              onChange={(event) => { setPlaying(false); setAt(Number(event.target.value)); }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span aria-hidden="true" className="pointer-events-none absolute top-[2px] w-[64px] -translate-x-1/2 transition-[left] duration-300" style={{ left: `clamp(32px, ${last ? (at / last) * 100 : 100}%, calc(100% - 32px))` }}>
              <LineBus className="block w-full" />
            </span>
          </div>
        </div>
        {atEnd ? (
          <button type="button" className="button button-white h-12" onClick={() => setAt(0)}>
            <RotateCcw className="h-[18px] w-[18px]" /> From the start
          </button>
        ) : (
          <button type="button" className="button button-bus h-12" onClick={() => setPlaying(!playing)}>
            {playing ? <Pause className="h-[18px] w-[18px]" /> : <Play className="h-[18px] w-[18px]" />} {playing ? 'Pause' : 'Play'}
          </button>
        )}
      </div>
    </section>
  );
}
