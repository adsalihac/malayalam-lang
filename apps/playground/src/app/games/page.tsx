'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { DriverPicture } from '@/components/art/Crew';
import { LogoMark } from '@/components/art/Logo';
import { DriveBoard } from '@/components/games/DriveBoard';
import { HighlightedCode } from '@/components/HighlightedCode';
import { SiteFooter } from '@/components/SiteFooter';
import { useProgress } from '@/hooks/useProgress';
import { DRIVE_LEVELS, showcaseLevel, startOf } from '@/lib/games/drive';
import { GUESS_ROUNDS } from '@/lib/games/guess';
import { ORDER_PUZZLES } from '@/lib/games/order';
import { bestTimeKey, WORD_ROUNDS } from '@/lib/games/words';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';

const SHOWN = showcaseLevel();

export default function GamesPage() {
  const [drives] = useProgress('drive');
  const [orders] = useProgress('order');
  const [guesses] = useProgress('guess');
  const [words] = useProgress('words');
  const [best, setBest] = useState<number>();

  useEffect(() => {
    const times = WORD_ROUNDS.map((r) => Number(storage.get(bestTimeKey(r.id)))).filter(Boolean);
    if (times.length) setBest(Math.min(...times));
  }, []);

  const roads = DRIVE_LEVELS.length;
  const driven = `${(drives.length / roads) * 100}%`;

  return (
    <>
      <main>
        <section className="grid bg-sun text-paint lg:grid-cols-[4fr_5fr]">
          <div className="flex flex-col items-start px-5 py-12 sm:px-8 lg:px-[clamp(1.5rem,3.6vw,3.5rem)] lg:py-14">
            <h1 className="painted text-[clamp(3.25rem,5.9vw,5.25rem)] !leading-none">Drive the bus</h1>
            <p className="mt-5 max-w-[30ch] text-[22px] leading-relaxed">
              Write a program that steers through town and picks up everyone waiting.
            </p>
            <div className="mt-auto w-full pt-6">
              <div className="flex items-end justify-between">
                <p className="pb-[50px] text-[19px] font-bold">
                  {drives.length < roads ? `Road ${drives.length + 1} of ${roads}` : `All ${roads} roads driven`}
                </p>
                <DriverPicture className="mr-[4%] w-[140px] sm:w-[170px]" />
              </div>
              <div aria-hidden="true" className="relative h-3 bg-white">
                <div className="h-full bg-bus" style={{ width: driven }} />
                <LogoMark className="absolute bottom-[9px] h-11 w-11" style={{ left: `clamp(0px, calc(${driven} - 22px), calc(100% - 44px))` }} />
              </div>
            </div>
            <Link href="/games/drive" className="button button-ink mt-9 h-[58px] px-6 text-xl">
              {drives.length ? 'Keep driving' : 'Start the engine'} <ArrowRight className="h-[18px] w-[18px]" />
            </Link>
          </div>
          <div className="flex items-center overflow-hidden bg-[#86bf6d]">
            <DriveBoard map={SHOWN.map} scene={SHOWN.scene} step={startOf(SHOWN)} className="block h-full w-full" />
          </div>
        </section>

        <ul className="grid lg:grid-cols-3">
          <GameTile
            href="/games/order"
            className="bg-[#bfe6f1] text-paint"
            title="Put the lines in order"
            text="Rebuild a shuffled program so it runs."
            progress={`${orders.length} of ${ORDER_PUZZLES.length} puzzles`}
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
            progress={`${guesses.length} of ${GUESS_ROUNDS.length} rounds`}
          >
            <p className="font-mono text-2xl sm:text-[27px]"><HighlightedCode code="കാണിക്കുക(17 % 5)" /></p>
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
            progress={best ? `Best time ${best} s` : `${words.length} of ${WORD_ROUNDS.length} rounds`}
          >
            <div className="grid grid-cols-2 gap-0.5 text-paint">
              {[['എങ്കിൽ', 'if'], ['കൂടെ', '&&'], ['എന്ത്', 'while']].flatMap(([word, js]) => [
                <span key={word} lang="ml" className="painted bg-paper-yellow px-4 py-2.5 text-2xl">{word}</span>,
                <span key={js} className="flex items-center bg-white px-4 font-mono text-[19px]">{js}</span>,
              ])}
            </div>
          </GameTile>
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}

function GameTile({
  href,
  title,
  text,
  progress,
  className,
  children,
}: Readonly<{ href: string; title: string; text: string; progress: string; className: string; children: React.ReactNode }>) {
  return (
    <li className={className}>
      <Link href={href} className="group flex h-full min-h-[380px] flex-col gap-4 px-5 py-9 -outline-offset-8 outline-current sm:px-8 lg:px-10">
        <div aria-hidden="true" className="flex min-h-[180px] flex-1 flex-col justify-center">{children}</div>
        <div>
          <h2 className="painted text-[34px] group-hover:underline">{title}</h2>
          <p className="mt-1 text-[19px]">{text}</p>
        </div>
        <p className="font-bold">{progress}</p>
      </Link>
    </li>
  );
}
