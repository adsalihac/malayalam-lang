'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Wrench } from 'lucide-react';
import { BreakdownScene } from '@/components/games/BreakdownScene';
import { GameBar, LevelMenu } from '@/components/games/GameBar';
import { HighlightedCode } from '@/components/HighlightedCode';
import { Verdict } from '@/components/Verdict';
import { useProgress } from '@/hooks/useProgress';
import { BREAKDOWNS, expectedOf, repaired, shows, type Breakdown } from '@/lib/games/breakdown';
import { shuffle } from '@/lib/games/shuffle';
import { cn } from '@/lib/utils';

export default function BreakdownPage() {
  const [done, complete] = useProgress('breakdown');
  const [currentId, setCurrentId] = useState(BREAKDOWNS[0].id);
  const index = BREAKDOWNS.findIndex((b) => b.id === currentId);

  return (
    <>
      <GameBar title="Breakdown">
        <LevelMenu noun="Bus" levels={BREAKDOWNS} current={currentId} done={done} onPick={setCurrentId} />
      </GameBar>
      <Repair key={currentId} bus={BREAKDOWNS[index]} next={BREAKDOWNS[index + 1]} onComplete={complete} onNext={setCurrentId} />
    </>
  );
}

/** A printed ticket of output, stamped right or wrong. */
function Ticket({ title, lines, stamp }: Readonly<{ title: string; lines: string[]; stamp: 'right' | 'wrong' }>) {
  return (
    <div className="torn min-w-0 flex-1 bg-white px-4 pb-7 pt-3 text-paint">
      <h3 className="border-b-2 border-dashed border-paint/40 pb-2 text-[17px] font-bold">{title}</h3>
      <ol lang="ml" className="mt-2 font-mono text-lg leading-7 sm:text-xl">
        {lines.map((line, i) => <li key={i} className="break-words">{line}</li>)}
      </ol>
      <span className={cn('painted ml-auto mt-1 block w-fit -rotate-6 border-4 px-2 text-lg', stamp === 'right' ? 'border-leaf text-leaf' : 'border-bus text-bus')}>
        {stamp === 'right' ? 'RIGHT' : 'WRONG'}
      </span>
    </div>
  );
}

function Repair({
  bus,
  next,
  onComplete,
  onNext,
}: Readonly<{ bus: Breakdown; next?: Breakdown; onComplete: (id: string) => void; onNext: (id: string) => void }>) {
  /** The line pressed last, and whether the broken one has been found. */
  const [pressed, setPressed] = useState<number>();
  const found = pressed === bus.bad;
  const [tried, setTried] = useState<string>();
  // Shuffled in the browser only, so the page and the server agree at first.
  const [repairs, setRepairs] = useState<string[]>(bus.repairs);
  useEffect(() => setRepairs(shuffle(bus.repairs)), [bus]);

  const mended = tried === bus.repairs[0];
  const expected = useMemo(() => expectedOf(bus), [bus]);
  const lines = mended ? bus.lines.map((line, i) => (i === bus.bad - 1 ? bus.repairs[0] : line)) : bus.lines;
  const actual = useMemo(() => shows(tried ? repaired(bus, tried) : bus.lines.join('\n')).lines, [bus, tried]);

  useEffect(() => {
    if (mended) onComplete(bus.id);
  }, [mended, bus.id, onComplete]);

  return (
    <main className="grid min-h-0 flex-1 lg:grid-cols-[5fr_4fr]">
      <div className="flex min-w-0 flex-col bg-sunken">
        <BreakdownScene mended={mended} clue={bus.clue} className="h-[250px] shrink-0 sm:h-[300px] lg:h-auto lg:min-h-[260px] lg:flex-1" />
        <div className="bg-surface px-5 py-4 sm:px-8">
          <h2 className="painted text-[26px]">{bus.title}</h2>
          <p className="mt-1 text-lg leading-relaxed">{bus.task} One line is wrong.</p>
        </div>
        <div className="flex gap-3 px-5 pb-2 pt-4 sm:gap-5 sm:px-8">
          <Ticket title="It should show" lines={expected} stamp="right" />
          <Ticket title={tried && !mended ? 'With that repair' : 'It shows'} lines={actual} stamp={mended ? 'right' : 'wrong'} />
        </div>
      </div>

      <div className="board flex min-w-0 flex-col bg-board text-[#eaf3ee]">
        <p className="px-5 pt-5 text-[17px] text-white/80 sm:px-6">
          {found ? 'You found the broken line.' : 'Press the line you think is broken.'}
        </p>
        <ol aria-label="The program" className="py-3 font-mono text-lg sm:text-xl">
          {lines.map((line, i) => {
            const number = i + 1;
            const isBad = found && number === bus.bad;
            const missed = !found && pressed === number;
            return (
              <li key={number}>
                <button
                  type="button"
                  disabled={found}
                  onClick={() => setPressed(number)}
                  aria-label={`Line ${number}: ${line.trim()}`}
                  className={cn(
                    'flex min-h-[46px] w-full items-center gap-3 px-5 text-left -outline-offset-4 enabled:hover:bg-white/10 sm:px-6',
                    isBad && (mended ? 'bg-[#1d4a40] shadow-[inset_5px_0_0_#8fdfae]' : 'bg-[#4a1d1a] shadow-[inset_5px_0_0_#cf2620]'),
                    missed && 'bg-white/5'
                  )}
                >
                  <span className="w-5 shrink-0 text-white/50">{number}</span>
                  <span className="min-w-0 whitespace-pre-wrap break-words"><HighlightedCode code={line} /></span>
                  {isBad && !mended && <Wrench className="ml-auto h-5 w-5 shrink-0 text-[#ff9d92]" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ol>

        <div role="status" className="px-5 sm:px-6">
          {!found && pressed !== undefined && (
            <p className="bg-white/10 px-4 py-3 text-lg">Line {pressed} is doing its job. Look at what the tickets say and try another line.</p>
          )}
        </div>

        {found && !mended && (
          <div className="mx-5 bg-white/10 px-4 py-4 sm:mx-6">
            <p className="text-lg">
              <strong className="text-sun">Line {bus.bad} it is.</strong> Pick the spare part that fixes it.
            </p>
            <ul className="mt-3 flex flex-wrap gap-3">
              {repairs.map((repair) => (
                <li key={repair}>
                  <button
                    type="button"
                    lang="ml"
                    onClick={() => setTried(repair)}
                    className={cn(
                      'relative min-h-[52px] bg-[#eaf3ee] py-2 pl-9 pr-5 text-left font-mono text-[17px] font-semibold text-paint [clip-path:polygon(18px_0,100%_0,100%_100%,18px_100%,0_50%)] hover:bg-sun sm:text-lg',
                      tried === repair && 'bg-[#f29b90] hover:bg-[#f29b90]'
                    )}
                  >
                    <span aria-hidden="true" className="absolute left-[14px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-board" />
                    {repair.trim()}
                  </button>
                </li>
              ))}
            </ul>
            {tried && <p className="mt-3 text-lg">Not that one. The ticket on the left shows what the bus does with it.</p>}
          </div>
        )}

        <div className="mt-auto pt-5">
          {mended && (
            <Verdict
              kind="good"
              title={<span lang="ml">ശരിയാണ്!</span>}
              action={
                next ? (
                  <button type="button" autoFocus className="button button-bus h-14 px-6 text-[19px] !outline-current" onClick={() => onNext(next.id)}>
                    Next bus <ArrowRight className="h-[18px] w-[18px]" />
                  </button>
                ) : (
                  <Link href="/games" className="button button-bus h-14 px-6 text-[19px]">More games</Link>
                )
              }
            >
              {bus.why}
            </Verdict>
          )}
        </div>
      </div>
    </main>
  );
}
