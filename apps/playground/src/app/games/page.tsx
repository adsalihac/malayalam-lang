'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { DriverPicture } from '@/components/art/Crew';
import { LogoMark } from '@/components/art/Logo';
import { DriveBoard } from '@/components/games/DriveBoard';
import { GameTiles, useBestTime } from '@/components/games/GameTiles';
import { SiteFooter } from '@/components/SiteFooter';
import { usePass } from '@/hooks/usePass';
import { useProgress } from '@/hooks/useProgress';
import { DRIVE_LEVELS, showcaseLevel, startOf } from '@/lib/games/drive';
import { earned, totalStars } from '@/lib/pass';
import { BREAKDOWNS } from '@/lib/games/breakdown';
import { GUESS_ROUNDS } from '@/lib/games/guess';
import { ORDER_PUZZLES } from '@/lib/games/order';
import { WORD_ROUNDS } from '@/lib/games/words';
import { cn } from '@/lib/utils';

const SHOWN = showcaseLevel();

export default function GamesPage() {
  const [drives] = useProgress('drive');
  const [orders] = useProgress('order');
  const [guesses] = useProgress('guess');
  const [repairs] = useProgress('breakdown');
  const [words] = useProgress('words');
  const best = useBestTime();
  const pass = usePass();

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

        <dl aria-label="Your trip so far" className="grid grid-cols-2 bg-surface text-center md:grid-cols-4">
          {[
            { label: 'Fares collected', value: `₹${pass ? earned(pass) : 0}` },
            { label: 'Stars on the roads', value: `${pass ? totalStars(pass) : 0} / ${roads * 3}` },
            { label: 'Puzzles and rounds', value: `${orders.length + guesses.length + words.length + repairs.length} / ${ORDER_PUZZLES.length + GUESS_ROUNDS.length + WORD_ROUNDS.length + BREAKDOWNS.length}` },
            { label: 'Best word match', value: best ? `${best} s` : '–' },
          ].map(({ label, value }, i) => (
            <div key={label} className={cn('flex flex-col-reverse px-3 py-4', (i === 1 || i === 2) && 'max-md:bg-sunken', i % 2 === 1 && 'md:bg-sunken')}>
              <dt className="text-[17px] text-soft">{label}</dt>
              <dd className="painted text-[32px] tabular-nums !leading-tight">{value}</dd>
            </div>
          ))}
        </dl>

        <h2 className="sr-only">More games</h2>
        <GameTiles />
      </main>
      <SiteFooter />
    </>
  );
}
