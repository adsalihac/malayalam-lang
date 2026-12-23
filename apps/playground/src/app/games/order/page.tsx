'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { GameTop } from '@/components/games/GameTop';
import { LevelPicker } from '@/components/games/LevelPicker';
import { RouteStrip } from '@/components/games/RouteStrip';
import { Verdict, VERDICT_BUTTON } from '@/components/games/Verdict';
import { HighlightedCode } from '@/components/HighlightedCode';
import { RunButton } from '@/components/RunButton';
import { useProgram } from '@/hooks/useProgram';
import { useProgress } from '@/hooks/useProgress';
import { layOut, ORDER_PUZZLES, toProgram, type OrderPuzzle } from '@/lib/games/order';
import { shuffle } from '@/lib/games/shuffle';
import { storage } from '@/lib/storage';

export default function OrderPage() {
  const [done, complete] = useProgress('order');
  const [currentId, setCurrentId] = useState<string>();

  useEffect(() => {
    const finished = (storage.get('order') ?? '').split(',');
    setCurrentId((ORDER_PUZZLES.find((p) => finished.indexOf(p.id) === -1) ?? ORDER_PUZZLES[0]).id);
  }, []);

  const index = ORDER_PUZZLES.findIndex((p) => p.id === currentId);
  return (
    <>
      <GameTop title="Put the lines in order">
        <LevelPicker levels={ORDER_PUZZLES} current={currentId ?? ''} done={done} onPick={setCurrentId} />
      </GameTop>
      {index !== -1 && (
        <Puzzle
          key={currentId}
          puzzle={ORDER_PUZZLES[index]}
          next={ORDER_PUZZLES[index + 1]}
          doneCount={done.length}
          onComplete={complete}
          onNext={setCurrentId}
        />
      )}
    </>
  );
}

function Puzzle({
  puzzle,
  next,
  doneCount,
  onComplete,
  onNext,
}: Readonly<{ puzzle: OrderPuzzle; next?: OrderPuzzle; doneCount: number; onComplete: (id: string) => void; onNext: (id: string) => void }>) {
  const all = puzzle.lines.concat(puzzle.extra ?? []);
  // Lines are tracked by number, since a program can hold the same line twice.
  const [mixed] = useState(() => {
    const order = shuffle(all.map((_, i) => i));
    return order.every((n, i) => n === i) ? order.reverse() : order;
  });
  const [placed, setPlaced] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<{ good: boolean; text: string }>();
  const { run, stop, clear, status, lines } = useProgram();

  const change = (order: number[]) => {
    clear();
    setVerdict(undefined);
    setPlaced(order);
  };
  const move = (from: number, to: number) => {
    const order = placed.slice();
    const [line] = order.splice(from, 1);
    order.splice(to, 0, line);
    change(order);
  };

  const check = async () => {
    setVerdict(undefined);
    if (!placed.length) {
      setVerdict({ good: false, text: 'Choose a line to begin your program.' });
      return;
    }
    const ran = await run(toProgram(placed.map((n) => all[n])));
    if (!ran) {
      setVerdict({ good: false, text: 'This can’t run yet. Every { needs a matching } and something inside.' });
      return;
    }
    if (ran.result.stopped) return;
    const { problem } = ran.result;
    if (problem) {
      setVerdict({ good: false, text: problem.en });
      return;
    }
    const output = ran.result.lines.map((l) => l.text);
    const good = output.length === puzzle.expected.length && output.every((l, i) => l === puzzle.expected[i]);
    setVerdict({ good, text: good ? 'That runs just right.' : 'It runs, but shows something else. Compare the two outputs.' });
    if (good) onComplete(puzzle.id);
  };

  const program = layOut(placed.map((n) => all[n]));
  const left = mixed.filter((n) => placed.indexOf(n) === -1);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6">
      <div className="max-w-3xl">
        <RouteStrip
          total={ORDER_PUZZLES.length}
          at={doneCount}
          celebrate={verdict?.good}
          label={`${doneCount} of ${ORDER_PUZZLES.length} puzzles done`}
        />
      </div>
      <h2 className="mt-7 text-3xl font-bold">
        <span lang="ml">{puzzle.ml}</span> <span className="font-normal text-soft">{puzzle.en}</span>
      </h2>
      <p className="mt-2 max-w-[60ch] text-lg leading-relaxed">{puzzle.goal}</p>

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="overflow-hidden rounded-lg border bg-surface">
          <div className="flex items-center gap-2 border-b px-4 py-2.5">
            <h3 className="mr-auto text-lg font-bold">Your program</h3>
            {placed.length > 0 && (
              <button type="button" className="button button-quiet" onClick={() => change([])}>Clear</button>
            )}
            <RunButton running={status === 'running'} onRun={check} onStop={stop} />
          </div>
          {verdict && (
            <Verdict
              good={verdict.good}
              action={
                verdict.good &&
                (next ? (
                  <button type="button" className={VERDICT_BUTTON} onClick={() => onNext(next.id)}>Next: {next.ml}</button>
                ) : (
                  <Link href="/games" className={VERDICT_BUTTON}>More games</Link>
                ))
              }
            >
              {verdict.good && <span lang="ml">ശരിയാണ്! </span>}
              {verdict.text}
            </Verdict>
          )}
          <ol className="min-h-[220px] p-2 sm:p-3">
            {program.map((line, i) => (
              <li key={placed[i]} className="flex items-center gap-1 rounded hover:bg-sunken">
                <span className="w-7 shrink-0 text-right font-mono text-sm text-soft">{i + 1}</span>
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre py-2.5 font-mono" style={{ paddingLeft: 10 + line.depth * 22 }}>
                  <HighlightedCode code={line.text} />
                </code>
                <LineButton label={`Move line ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp /></LineButton>
                <LineButton label={`Move line ${i + 1} down`} disabled={i === program.length - 1} onClick={() => move(i, i + 1)}><ArrowDown /></LineButton>
                <LineButton label={`Take line ${i + 1} out`} onClick={() => change(placed.filter((n) => n !== placed[i]))}><X /></LineButton>
              </li>
            ))}
            {program.length === 0 && <li className="px-3 py-3 text-lg text-soft">Choose the line that should run first.</li>}
          </ol>
        </section>

        <div className="space-y-6">
          <section>
            <h3 className="text-lg font-bold">Lines to use</h3>
            <ul className="mt-3 space-y-2">
              {left.map((n) => (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => change(placed.concat(n))}
                    className="w-full overflow-x-auto whitespace-pre rounded border border-l-[10px] border-l-[#ffc629] bg-surface px-4 py-3 text-left font-mono hover:border-ink"
                  >
                    <HighlightedCode code={all[n]} />
                  </button>
                </li>
              ))}
              {left.length === 0 && <li className="text-soft">All lines are in. Press Run to try it.</li>}
            </ul>
          </section>
          <section className="grid grid-cols-2 gap-4 rounded-lg bg-sunken p-4">
            <Lines title="It should show" lines={puzzle.expected} />
            <Lines title="Yours shows" lines={lines.slice(0, 12).map((l) => l.text)} />
          </section>
        </div>
      </div>
    </main>
  );
}

function LineButton({ label, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded text-soft hover:text-ink disabled:opacity-25 [&>svg]:h-[18px] [&>svg]:w-[18px]"
      {...rest}
    >
      {children}
    </button>
  );
}

function Lines({ title, lines }: Readonly<{ title: string; lines: string[] }>) {
  return (
    <div className="min-w-0">
      <h3 className="font-bold">{title}</h3>
      <div className="mt-1 break-words font-mono leading-7">
        {lines.length ? lines.map((line, i) => <p key={i}>{line}</p>) : <p className="text-soft">–</p>}
      </div>
    </div>
  );
}
