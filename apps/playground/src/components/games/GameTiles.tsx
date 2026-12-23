'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Wrench } from 'lucide-react';
import { DriveBoard } from '@/components/games/DriveBoard';
import { HighlightedCode } from '@/components/HighlightedCode';
import { useProgress } from '@/hooks/useProgress';
import { BREAKDOWNS } from '@/lib/games/breakdown';
import { DRIVE_LEVELS, startOf } from '@/lib/games/drive';
import { GUESS_ROUNDS } from '@/lib/games/guess';
import { ORDER_PUZZLES } from '@/lib/games/order';
import { bestTimeKey, WORD_ROUNDS } from '@/lib/games/words';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';

const FIRST_ROAD = DRIVE_LEVELS[0];

/** The quickest round of Match the words played in this browser, in seconds. */
export function useBestTime() {
  const [best, setBest] = useState<number>();
  useEffect(() => {
    const times = WORD_ROUNDS.map((r) => Number(storage.get(bestTimeKey(r.id)))).filter(Boolean);
    if (times.length) setBest(Math.min(...times));
  }, []);
  return best;
}

/** A tile for each game, with a taste of how it plays and how far you have got. */
export function GameTiles({ withDrive = false }: Readonly<{ withDrive?: boolean }>) {
  const [drives] = useProgress('drive');
  const [orders] = useProgress('order');
  const [guesses] = useProgress('guess');
  const [words] = useProgress('words');
  const [repairs] = useProgress('breakdown');
  const best = useBestTime();

  return (
    <ul className={cn('grid sm:grid-cols-2', withDrive ? 'sm:max-xl:[&>li:last-child]:col-span-2 xl:grid-cols-5' : 'lg:grid-cols-4')}>
      {withDrive && (
        <GameTile
          href="/games/drive"
          className="bg-[#86bf6d] text-paint"
          title="Drive the bus"
          text="Steer through town with a program."
          done={drives.length}
          of={DRIVE_LEVELS.length}
          unit="roads"
          flush
        >
          <DriveBoard map={FIRST_ROAD.map} scene={FIRST_ROAD.scene} step={startOf(FIRST_ROAD)} className="block w-full" />
        </GameTile>
      )}
      <GameTile
        href="/games/order"
        className="bg-[#bfe6f1] text-paint"
        title="Put the lines in order"
        text="Rebuild a shuffled program so it runs."
        done={orders.length}
        of={ORDER_PUZZLES.length}
        unit="puzzles"
      >
        <div className="space-y-2.5 font-mono text-lg">
          {['n = n - 1', 'n = 3', 'എന്ത് (n > 0) {'].map((line, i) => (
            <p key={line} className="on-paper w-fit bg-white px-4 py-2" style={{ marginLeft: [44, 0, 18][i] }}>
              <HighlightedCode code={line} />
            </p>
          ))}
        </div>
      </GameTile>
      <GameTile
        href="/games/guess"
        className="board bg-[#0f2823] text-[#eaf3ee]"
        title="What will it show?"
        text="Read a short program, choose its output."
        done={guesses.length}
        of={GUESS_ROUNDS.length}
        unit="rounds"
      >
        <p className={cn('whitespace-nowrap font-mono text-2xl', withDrive ? 'xl:text-[21px]' : 'sm:text-[27px]')}><HighlightedCode code="കാണിക്കുക(17 % 5)" /></p>
        <div className="mt-5 grid grid-cols-4 gap-0.5 text-center font-mono text-xl font-semibold">
          {['3', '2', '3.4', '12'].map((option, i) => (
            <span key={option} className={cn('py-3', i === 1 ? 'bg-sun text-paint' : 'bg-white/15')}>{option}</span>
          ))}
        </div>
      </GameTile>
      <GameTile
        href="/games/words"
        className="bg-[#cf2620] text-white"
        title="Match the words"
        text="Beat the clock in three spellings."
        done={words.length}
        of={WORD_ROUNDS.length}
        unit="rounds"
        extra={best && `best ${best} s`}
      >
        <div className="grid grid-cols-2 gap-0.5 text-paint">
          {[['എങ്കിൽ', 'if'], ['കൂടെ', '&&'], ['എന്ത്', 'while']].flatMap(([word, js]) => [
            <span key={word} lang="ml" className="painted bg-paper-yellow px-4 py-2.5 text-2xl">{word}</span>,
            <span key={js} className="flex items-center bg-white px-4 font-mono text-[19px]">{js}</span>,
          ])}
        </div>
      </GameTile>
      <GameTile
        href="/games/breakdown"
        className="bg-[#1f6fa8] text-white"
        title="Breakdown"
        text="Find the broken line and mend the bus."
        done={repairs.length}
        of={BREAKDOWNS.length}
        unit="buses"
      >
        <div className="font-mono text-lg">
          {['സീറ്റ് = 3', 'സീറ്റ് = സീറ്റ് + 1'].map((line, i) => (
            <p key={line} className={cn('on-paper flex items-center gap-3 px-4 py-2', i === 1 ? 'bg-bus text-white' : 'bg-white text-paint')}>
              <span className="min-w-0 truncate">{line}</span>
              {i === 1 && <Wrench className="ml-auto h-5 w-5 shrink-0" />}
            </p>
          ))}
        </div>
      </GameTile>
    </ul>
  );
}

function GameTile({
  href,
  title,
  text,
  done,
  of,
  unit,
  extra,
  flush = false,
  className,
  children,
}: Readonly<{
  href: string;
  title: string;
  text: string;
  done: number;
  of: number;
  unit: string;
  extra?: React.ReactNode;
  /** The preview runs to the tile's edges. */
  flush?: boolean;
  className: string;
  children: React.ReactNode;
}>) {
  const finished = done >= of;
  return (
    <li className={className}>
      <Link href={href} className="group flex h-full min-h-[400px] flex-col -outline-offset-8 outline-current">
        <div aria-hidden="true" className={cn('flex min-h-[190px] flex-1 flex-col justify-center', !flush && 'px-5 pt-9 sm:px-8 lg:px-10')}>
          {children}
        </div>
        <div className="px-5 pb-8 pt-5 sm:px-8 lg:px-10">
          <h3 className="painted text-[32px]">{title}</h3>
          <p className="mt-1 text-[19px]">{text}</p>
          {/* A track of the whole game, filled as far as you have played. */}
          <div aria-hidden="true" className="mt-5 flex gap-1">
            {Array.from({ length: of }, (_, i) => (
              <span key={i} className={cn('h-2 flex-1 bg-current', i >= done && 'opacity-25')} />
            ))}
          </div>
          <p className="mt-3 flex items-center justify-between gap-3 font-bold">
            <span className="flex items-center gap-1.5">
              {finished && <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />}
              {done} of {of} {unit}{extra && <>, {extra}</>}
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap text-lg group-hover:underline">
              {done === 0 ? 'Play' : finished ? 'Play again' : 'Carry on'}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" strokeWidth={2.6} aria-hidden="true" />
            </span>
          </p>
        </div>
      </Link>
    </li>
  );
}
