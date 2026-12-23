'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { UserRound } from 'lucide-react';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { DriveBoard } from '@/components/games/DriveBoard';
import { GameTop } from '@/components/games/GameTop';
import { LevelPicker } from '@/components/games/LevelPicker';
import { Verdict, VERDICT_BUTTON } from '@/components/games/Verdict';
import { ProblemCard } from '@/components/ProblemCard';
import { RunButton } from '@/components/RunButton';
import { useProgram } from '@/hooks/useProgram';
import { useProgress } from '@/hooks/useProgress';
import {
  COMMANDS,
  countLines,
  cutEndless,
  CRASH,
  DRIVE_LEVELS,
  driveWorld,
  find,
  judge,
  readDrive,
  startOf,
  type DriveLevel,
  type DriveOutcome,
  type DriveStep,
} from '@/lib/games/drive';
import { replaceWord } from '@/lib/replaceWord';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';

/** How a trip ended: as the road judges it, or cut short. */
type Ending = DriveOutcome | 'endless' | 'stopped';

const MISSES: Record<Exclude<Ending, 'arrived'>, string> = {
  endless: 'This loop never ends, so the bus keeps repeating itself. Change the loop so it can finish.',
  stopped: 'You stopped the bus. Change your program, or run it again.',
  crashed: 'The bus left the road here. Turn sooner, or drive fewer squares.',
  'missed-riders': 'You arrived, but someone is still waiting at the roadside.',
  'not-there': 'The bus stopped before the last stop. Keep going.',
  'did-not-move': 'The bus didn’t move. Try മുന്നോട്ട്()',
};

export default function DrivePage() {
  const [done, complete] = useProgress('drive');
  const [currentId, setCurrentId] = useState<string>();

  // Pick up at the first road not finished yet.
  useEffect(() => {
    const finished = (storage.get('drive') ?? '').split(',');
    setCurrentId((DRIVE_LEVELS.find((l) => finished.indexOf(l.id) === -1) ?? DRIVE_LEVELS[0]).id);
  }, []);

  const index = DRIVE_LEVELS.findIndex((l) => l.id === currentId);
  return (
    <>
      <GameTop title="Drive the bus">
        <LevelPicker levels={DRIVE_LEVELS} current={currentId ?? ''} done={done} onPick={setCurrentId} />
      </GameTop>
      {index !== -1 && (
        <Level
          key={currentId}
          level={DRIVE_LEVELS[index]}
          next={DRIVE_LEVELS[index + 1]}
          onComplete={complete}
          onNext={setCurrentId}
        />
      )}
    </>
  );
}

function Level({
  level,
  next,
  onComplete,
  onNext,
}: Readonly<{ level: DriveLevel; next?: DriveLevel; onComplete: (id: string) => void; onNext: (id: string) => void }>) {
  const saveKey = `drive:${level.id}`;
  const [world] = useState(() => driveWorld(level));
  const program = useProgram(storage.get(saveKey) ?? level.starter, world);
  const { code, setCode, run, stop, clear } = program;
  const editor = useRef<EditorHandle>();
  const board = useRef<HTMLDivElement>(null);

  // A run is worked out at once, then played back a step at a time.
  const [trip, setTrip] = useState<{ steps: DriveStep[]; outcome: Ending; lines: number }>();
  const [shown, setShown] = useState(0);
  const stepMs = trip ? Math.max(40, Math.min(320, 9000 / trip.steps.length)) : 0;
  const playing = trip !== undefined && shown < trip.steps.length;

  useEffect(() => {
    if (!trip || !playing) return undefined;
    const timer = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 60 : stepMs);
    return () => clearTimeout(timer);
  }, [trip, playing, shown, stepMs]);

  const arrived = trip?.outcome === 'arrived' && !playing;
  useEffect(() => {
    if (arrived) onComplete(level.id);
  }, [arrived, level.id, onComplete]);

  const reset = () => {
    clear();
    setTrip(undefined);
    setShown(0);
  };

  const edit = (value: string) => {
    setCode(value);
    storage.set(saveKey, value);
  };

  const start = async () => {
    reset();
    const source = code;
    const ran = await run();
    if (!ran || ran.result.stopped) return;
    const { steps } = readDrive(ran.result.lines.map((l) => l.text));
    const cut = cutEndless(steps);
    setTrip({ steps: cut ?? steps, outcome: cut ? 'endless' : judge(level, steps), lines: countLines(source) });
    // On a phone the map is above the editor, often out of sight.
    board.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  /** Stops the program, or parks the bus where it is now. */
  const halt = () => {
    if (!playing || !trip) stop();
    else if (shown === 0) reset();
    else setTrip({ ...trip, steps: trip.steps.slice(0, shown), outcome: 'stopped' });
  };

  const step = (trip && shown > 0 && trip.steps[shown - 1]) || startOf(level);
  const riders = find(level.map, 'P').length;
  // The map explains these endings itself, and nothing is said before the bus gets there.
  const explained =
    playing || trip?.outcome === 'endless' || trip?.outcome === 'stopped' || program.problem?.en === CRASH;
  const problem = program.compiled.problem ?? (explained ? undefined : program.problem);
  const { printed } = readDrive(program.lines.map((l) => l.text));

  let verdict: React.ReactNode;
  if (arrived && trip) {
    const tidy = trip.lines <= level.par;
    verdict = (
      <Verdict
        good
        action={
          next ? (
            <button type="button" className={VERDICT_BUTTON} onClick={() => onNext(next.id)}>
              Next: {next.ml}
            </button>
          ) : (
            <Link href="/games" className={VERDICT_BUTTON}>More games</Link>
          )
        }
      >
        <span lang="ml">എത്തി!</span>{' '}
        {tidy
          ? `Everyone is home, in ${trip.lines} lines. That’s as tidy as it gets.`
          : `Everyone is home, in ${trip.lines} lines. It can be done in ${level.par}.`}
      </Verdict>
    );
  } else if (trip && !playing && !problem && trip.outcome !== 'arrived') {
    verdict = <Verdict good={false}>{MISSES[trip.outcome]}</Verdict>;
  }

  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <div className="min-w-0 p-4 sm:p-6">
        <h2 className="text-2xl font-bold">
          <span lang="ml">{level.ml}</span> <span className="font-normal text-soft">{level.en}</span>
        </h2>
        <p className="mt-1 max-w-[60ch] text-lg leading-relaxed">{level.task}</p>
        <div ref={board} className="mt-4 scroll-mt-4 overflow-hidden rounded-lg border">
          <DriveBoard
            map={level.map}
            scene={level.scene}
            moving={playing}
            arrived={arrived}
            step={step} stepMs={shown === 0 ? 0 : stepMs} className="mx-auto block max-h-[50dvh] w-full" />
          {riders > 0 && (
            <p className="flex items-center gap-2 bg-[#12302a] px-4 py-2 font-semibold text-white sm:px-5">
              On board
              <span className="flex gap-1.5" aria-hidden="true">
                {Array.from({ length: riders }, (_, i) => (
                  <UserRound key={i} className={cn('h-5 w-5', i < step.riders.length ? 'fill-[#ffc629] text-[#ffc629]' : 'text-white/50')} />
                ))}
              </span>
              <span className="ml-auto tabular-nums">{step.riders.length} of {riders}</span>
            </p>
          )}
          {verdict}
        </div>
      </div>

      <div className="flex min-w-0 flex-col border-t bg-surface lg:border-l lg:border-t-0">
        <div className="flex flex-wrap gap-2 border-b px-4 py-3">
          {COMMANDS.filter((c) => level.commands.indexOf(c.id) !== -1).map((c) => (
            <button
              key={c.id}
              type="button"
              // Questions belong inside a condition; actions get their own line.
              onClick={() =>
                c.id === 'clear' || c.id === 'arrived'
                  ? editor.current?.insert(`${c.ml}()`)
                  : editor.current?.insertLine(`${c.ml}()`)
              }
              className="rounded border px-3 py-1.5 text-left leading-tight hover:bg-sunken"
            >
              <span lang="ml" className="block font-bold">{c.ml}()</span>
              <span className="text-sm text-soft">{c.en}</span>
            </button>
          ))}
        </div>
        <div className="h-[300px] lg:h-auto lg:min-h-[260px] lg:flex-1">
          <CodeEditor
            code={code}
            onChange={edit}
            onRun={start}
            problem={problem}
            onReady={(handle) => (editor.current = handle)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t px-4 py-2.5">
          <button type="button" className="button button-quiet -ml-3" onClick={() => { reset(); edit(level.starter); }}>
            Start over
          </button>
          <button type="button" className="button button-quiet" onClick={() => { reset(); edit(level.solution); }}>
            Show the answer
          </button>
          <RunButton className="ml-auto" running={program.status === 'running' || playing} onRun={start} onStop={halt} />
        </div>
        {(problem || printed.length > 0) && (
          <div className="space-y-3 border-t bg-ground p-4">
            {problem && (
              <ProblemCard
                problem={problem}
                onGoTo={(line, column) => editor.current?.goTo(line, column)}
                onFix={(from, to) => edit(replaceWord(code, from, to))}
              />
            )}
            {printed.length > 0 && (
              <pre className="max-h-48 overflow-auto font-mono leading-7">{printed.join('\n')}</pre>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
