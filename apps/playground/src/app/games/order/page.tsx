'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUp, X } from 'lucide-react';
import { GameBar, LevelMenu } from '@/components/games/GameBar';
import { HighlightedCode } from '@/components/HighlightedCode';
import { BusStopScene } from '@/components/BusStopScene';
import { RouteStrip } from '@/components/RouteStrip';
import { RunButton } from '@/components/RunButton';
import { Verdict } from '@/components/Verdict';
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
      <GameBar title="Put the lines in order">
        <LevelMenu noun="Puzzle" levels={ORDER_PUZZLES} current={currentId ?? ORDER_PUZZLES[0].id} done={done} onPick={setCurrentId} />
      </GameBar>
      <RouteStrip
        label="Puzzles"
        stops={ORDER_PUZZLES.map((p) => ({ label: p.en, state: done.indexOf(p.id) === -1 ? undefined : 'done' }))}
        at={Math.max(0, index)}
        onPick={(i) => setCurrentId(ORDER_PUZZLES[i].id)}
      />
      {index !== -1 && (
        <Puzzle
          key={currentId}
          puzzle={ORDER_PUZZLES[index]}
          next={ORDER_PUZZLES[index + 1]}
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
  onComplete,
  onNext,
}: Readonly<{ puzzle: OrderPuzzle; next?: OrderPuzzle; onComplete: (id: string) => void; onNext: (id: string) => void }>) {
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
    <main className="grid flex-1 lg:grid-cols-[4fr_5fr]">
      <section className="day flex min-w-0 flex-col bg-[#bfe6f1] px-5 pt-7 text-paint sm:px-8 lg:px-10">
        <h2 className="painted text-[34px]">{puzzle.en}</h2>
        <p className="mt-1 max-w-[50ch] text-xl leading-relaxed">{puzzle.goal}</p>
        <h3 className="mt-7 text-lg font-bold">Lines to use</h3>
        <ul className="on-paper mt-3 space-y-2.5">
          {left.map((n, i) => (
            <li key={n} style={{ paddingLeft: (i % 3) * 18 }}>
              <button
                type="button"
                onClick={() => change(placed.concat(n))}
                className="max-w-full overflow-x-auto whitespace-pre bg-white px-4 py-2.5 text-left font-mono text-lg !outline-paint transition-transform hover:translate-x-1.5"
              >
                <HighlightedCode code={all[n]} />
              </button>
            </li>
          ))}
          {left.length === 0 && <li className="text-lg">All lines are in. Press Run to try it.</li>}
        </ul>
        <div className="mt-8 border-t-2 border-dashed border-paint/30 pt-5">
          <Lines title="It should show" lines={puzzle.expected} />
        </div>
        <BusStopScene sign={puzzle.ml} className="-mx-5 mt-auto h-[150px] w-auto bg-transparent pt-6 sm:-mx-8 lg:-mx-10" />
      </section>

      <section className="board flex min-w-0 flex-col bg-board text-[#eaf3ee]">
        <div className="flex min-h-[64px] items-center gap-2 px-5 pt-2 sm:px-6">
          <h3 className="mr-auto text-xl font-bold">Your program</h3>
          {placed.length > 0 && (
            <button type="button" className="icon-button px-3 font-semibold" onClick={() => change([])}>Clear</button>
          )}
        </div>
        <ol className="min-h-[240px] flex-1 px-2 pb-4 sm:px-4">
          {program.map((line, i) => (
            <li key={placed[i]} className="flex items-center rounded hover:bg-white/10">
              <span className="w-7 shrink-0 text-right font-mono text-white/60">{i + 1}</span>
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre py-2.5 font-mono text-lg sm:text-xl" style={{ paddingLeft: 14 + line.depth * 24 }}>
                <HighlightedCode code={line.text} />
              </code>
              <LineButton label={`Move line ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp /></LineButton>
              <LineButton label={`Move line ${i + 1} down`} disabled={i === program.length - 1} onClick={() => move(i, i + 1)}><ArrowDown /></LineButton>
              <LineButton label={`Take line ${i + 1} out`} onClick={() => change(placed.filter((n) => n !== placed[i]))}><X /></LineButton>
            </li>
          ))}
          {program.length === 0 && <li className="px-3 py-3 text-lg text-white/80">Choose the line that should run first.</li>}
        </ol>
        {lines.length > 0 && (
          <div className="border-t border-white/15 px-5 py-4 sm:px-6">
            <Lines title="Yours shows" lines={lines.slice(0, 12).map((l) => l.text)} />
          </div>
        )}
        {verdict && (
          <Verdict
            kind={verdict.good ? 'good' : 'hint'}
            title={verdict.good ? <span lang="ml">ശരിയാണ്!</span> : 'Not yet'}
            action={
              verdict.good &&
              (next ? (
                <button type="button" className="button button-bus h-14 px-6 text-[19px]" onClick={() => onNext(next.id)}>
                  Next puzzle <ArrowRight className="h-[18px] w-[18px]" />
                </button>
              ) : (
                <Link href="/games" className="button button-bus h-14 px-6 text-[19px]">More games</Link>
              ))
            }
          >
            {verdict.text}
          </Verdict>
        )}
        {!verdict?.good && (
          <div className="flex justify-end px-5 pb-6 pt-4">
            <RunButton running={status === 'running'} onRun={check} onStop={stop} />
          </div>
        )}
      </section>
    </main>
  );
}

function LineButton({ label, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex h-11 w-9 shrink-0 items-center justify-center rounded text-white/75 hover:text-white disabled:opacity-25 [&>svg]:h-[18px] [&>svg]:w-[18px]"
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
      <div className="mt-1 break-words font-mono text-lg leading-8">
        {lines.length ? lines.map((line, i) => <p key={i}>{line}</p>) : <p>–</p>}
      </div>
    </div>
  );
}
