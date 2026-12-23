'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUp, CornerUpLeft, CornerUpRight, Flag, Lightbulb, RotateCcw, Search, UserRound } from 'lucide-react';
import { DriverPicture } from '@/components/art/Crew';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { DriveBoard } from '@/components/games/DriveBoard';
import { GameBar, LevelMenu, Stars } from '@/components/games/GameBar';
import { ProblemCard } from '@/components/ProblemCard';
import { RunButton } from '@/components/RunButton';
import { Verdict } from '@/components/Verdict';
import { useProgram } from '@/hooks/useProgram';
import { usePass } from '@/hooks/usePass';
import { useProgress } from '@/hooks/useProgress';
import {
  COMMANDS,
  countLines,
  cutEndless,
  CRASH,
  DRIVE_LEVELS,
  driveWorld,
  FARE,
  find,
  judge,
  readDrive,
  startOf,
  type CommandId,
  type DriveLevel,
  type DriveOutcome,
  type DriveStep,
} from '@/lib/games/drive';
import { FARES, saveStars, starsFor } from '@/lib/pass';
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

const TILES: Record<CommandId, { icon: typeof ArrowUp; colour: string }> = {
  forward: { icon: ArrowUp, colour: 'bg-sun' },
  left: { icon: CornerUpLeft, colour: 'bg-paper-blue' },
  right: { icon: CornerUpRight, colour: 'bg-paper-pink' },
  clear: { icon: Search, colour: 'bg-paper-green' },
  arrived: { icon: Flag, colour: 'bg-white' },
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
  return index === -1 ? null : (
    <Level
      key={currentId}
      level={DRIVE_LEVELS[index]}
      next={DRIVE_LEVELS[index + 1]}
      done={done}
      onComplete={complete}
      onPick={setCurrentId}
    />
  );
}

function Level({
  level,
  next,
  done,
  onComplete,
  onPick,
}: Readonly<{ level: DriveLevel; next?: DriveLevel; done: string[]; onComplete: (id: string) => void; onPick: (id: string) => void }>) {
  const saveKey = `drive:${level.id}`;
  const [world] = useState(() => driveWorld(level));
  const program = useProgram(storage.get(saveKey) ?? level.starter, world);
  const { code, setCode, run, stop, clear } = program;
  const editor = useRef<EditorHandle>();
  const board = useRef<HTMLDivElement>(null);

  // A run is worked out at once, then played back a step at a time.
  const [trip, setTrip] = useState<{ steps: DriveStep[]; outcome: Ending; lines: number }>();
  const [shown, setShown] = useState(0);
  const [hinting, setHinting] = useState(false);
  const stepMs = trip ? Math.max(40, Math.min(320, 9000 / trip.steps.length)) : 0;
  const playing = trip !== undefined && shown < trip.steps.length;

  useEffect(() => {
    if (!trip || !playing) return undefined;
    const timer = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 60 : stepMs);
    return () => clearTimeout(timer);
  }, [trip, playing, shown, stepMs]);

  const arrived = trip?.outcome === 'arrived' && !playing;
  const earnedStars = trip ? starsFor(trip.lines, level.par) : 0;
  useEffect(() => {
    if (!arrived) return;
    onComplete(level.id);
    saveStars(level.id, earnedStars);
  }, [arrived, earnedStars, level.id, onComplete]);
  const stars = usePass()?.stars;

  const reset = () => {
    clear();
    setTrip(undefined);
    setShown(0);
    setHinting(false);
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
  const commands = COMMANDS.filter((c) => level.commands.indexOf(c.id) !== -1);
  const { printed } = readDrive(program.lines.map((l) => l.text));

  let verdict: React.ReactNode;
  if (arrived && trip) {
    const fare = riders * FARE + earnedStars * FARES.star;
    verdict = (
      <Verdict
        kind="good"
        title={<span lang="ml">എത്തി!</span>}
        action={
          next ? (
            <button type="button" className="button button-bus h-14 px-6 text-[19px]" onClick={() => onPick(next.id)}>
              Next road <ArrowRight className="h-[18px] w-[18px]" />
            </button>
          ) : (
            <Link href="/games" className="button button-bus h-14 px-6 text-[19px]">More games</Link>
          )
        }
      >
        <Stars count={earnedStars} className="mb-1 flex text-[40px]" />
        {earnedStars === 3
          ? `Everyone is home, in ${trip.lines} lines. That’s as tidy as it gets.`
          : `You used ${trip.lines} lines. Do it in ${level.par} or fewer for three stars.`}{' '}
        <strong className="whitespace-nowrap">This road pays ₹{fare}.</strong>
      </Verdict>
    );
  } else if (hinting) {
    verdict = (
      <Verdict
        kind="hint"
        title="Hint"
        action={
          <button type="button" className="button button-quiet" onClick={() => { reset(); edit(level.solution); }}>
            Show the answer
          </button>
        }
      >
        {level.hint}
      </Verdict>
    );
  } else if (trip && !playing && !problem && trip.outcome !== 'arrived') {
    verdict = <Verdict kind="hint" title="Not there yet">{MISSES[trip.outcome]}</Verdict>;
  }

  return (
    <main className="grid min-h-0 flex-1 lg:h-[calc(100dvh-68px)] lg:flex-none lg:grid-cols-[5fr_4fr]">
      <div className="flex min-w-0 flex-col bg-[#86bf6d] lg:overflow-y-auto">
        <GameBar title="Drive the bus" hideTitle>
          <LevelMenu noun="Road" levels={DRIVE_LEVELS} current={level.id} done={done} stars={stars} onPick={onPick} />
          {riders > 0 && (
            <p className="ml-auto flex items-center gap-x-2 font-bold tabular-nums sm:gap-x-4">
              <span className="flex items-center gap-1 whitespace-nowrap sm:gap-2">
                <UserRound className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                {step.riders.length} of {riders}<span className="sr-only sm:not-sr-only">on board</span>
              </span>
              <span className="whitespace-nowrap bg-sun px-2 py-1 sm:px-3 text-paint">
                <span className="sr-only sm:not-sr-only">Fares </span>₹{step.riders.length * FARE} of ₹{riders * FARE}
              </span>
            </p>
          )}
        </GameBar>
        <div ref={board} className="my-auto scroll-mt-4 overflow-hidden lg:grid lg:min-h-[260px] lg:flex-1">
          <DriveBoard
            map={level.map}
            scene={level.scene}
            moving={playing}
            arrived={arrived}
            step={step}
            stepMs={shown === 0 ? 0 : stepMs}
            className="block h-full max-h-[52dvh] w-full lg:max-h-none lg:min-h-0"
          />
        </div>
        {verdict ?? (
          <div className="flex items-end gap-5 bg-surface px-5 sm:px-8">
            <DriverPicture className="hidden w-[98px] shrink-0 pt-3 sm:block" />
            <div className="flex-1 py-4">
              <h2 className="painted text-[28px]">{level.en}</h2>
              <p className="mt-0.5 text-pretty text-lg leading-relaxed sm:text-[19px]">{level.task}</p>
            </div>
          </div>
        )}
      </div>

      <div className="board flex min-h-0 min-w-0 flex-col bg-board text-[#eaf3ee]">
        <div className="grid grid-cols-2 text-paint">
          {commands.map((c, i) => {
            const { icon: Icon, colour } = TILES[c.id];
            return (
              <button
                key={c.id}
                type="button"
                // Questions belong inside a condition; actions get their own line.
                onClick={() =>
                  c.id === 'clear' || c.id === 'arrived'
                    ? editor.current?.insert(`${c.ml}()`)
                    : editor.current?.insertLine(`${c.ml}()`)
                }
                className={cn(
                  'flex min-h-[72px] items-center gap-3 px-3 py-2 text-left leading-tight -outline-offset-4 !outline-paint hover:brightness-95 sm:gap-3.5 sm:px-5',
                  colour,
                  // An odd one out fills its row.
                  i === commands.length - 1 && i % 2 === 0 && 'col-span-2'
                )}
              >
                <Icon className="h-[26px] w-[26px] shrink-0" strokeWidth={2.8} aria-hidden="true" />
                <span className="min-w-0">
                  <strong lang="ml" className="block text-[17px] sm:text-[19px]">{c.ml}()</strong>
                  {c.en}
                </span>
              </button>
            );
          })}
        </div>
        <div className="h-[300px] lg:h-auto lg:min-h-[120px] lg:flex-1">
          <CodeEditor
            code={code}
            onChange={edit}
            onRun={start}
            problem={problem}
            onReady={(handle) => (editor.current = handle)}
          />
        </div>
        {printed.length > 0 && (
          <pre className="max-h-40 shrink-0 overflow-auto border-t border-white/15 px-6 py-3 font-mono text-lg leading-7">{printed.join('\n')}</pre>
        )}
        {problem && (
          <ProblemCard
            problem={problem}
            onGoTo={(line, column) => editor.current?.goTo(line, column)}
            onFix={(from, to) => edit(replaceWord(code, from, to))}
          />
        )}
        <div className="flex items-center justify-between gap-2 px-3 pb-6 pt-3 sm:px-5">
          <div className="flex">
            <button type="button" className="icon-button px-2.5 text-[17px] font-semibold" onClick={() => { reset(); edit(level.starter); }}>
              <RotateCcw className="h-[18px] w-[18px]" /> <span className="sr-only sm:not-sr-only">Start over</span>
            </button>
            <button type="button" className="icon-button px-2.5 text-[17px] font-semibold" aria-pressed={hinting} onClick={() => setHinting(!hinting)}>
              <Lightbulb className="h-[18px] w-[18px]" /> Hint
            </button>
          </div>
          <RunButton running={program.status === 'running' || playing} onRun={start} onStop={halt} />
        </div>
      </div>
    </main>
  );
}
