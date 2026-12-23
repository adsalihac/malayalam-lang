'use client';

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { DriveBoard } from '@/components/games/DriveBoard';
import { HighlightedCode } from '@/components/HighlightedCode';
import { useProgress } from '@/hooks/useProgress';
import { DRIVE_LEVELS, type DriveStep } from '@/lib/games/drive';
import { GUESS_QUESTIONS } from '@/lib/games/guess';
import { ORDER_PUZZLES } from '@/lib/games/order';
import { storage } from '@/lib/storage';

const SHOWN = DRIVE_LEVELS[4];
const PARKED: DriveStep = { x: 5, y: 0, turn: 0, riders: ['3,0'] };

export default function GamesPage() {
  const [drives] = useProgress('drive');
  const [orders] = useProgress('order');
  const [best, setBest] = useState<{ guess?: string | null; words?: string | null }>({});
  useEffect(() => setBest({ guess: storage.get('guess-best'), words: storage.get('words-best') }), []);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      <h1 lang="ml" className="painted text-5xl !leading-tight sm:text-6xl">കളിച്ചു പഠിക്കാം</h1>
      <p className="mt-3 max-w-[56ch] text-xl leading-relaxed text-soft">
        Learn by playing. Each game takes a few minutes and needs nothing but this page.
      </p>

      <Link
        href="/games/drive"
        className="group mt-10 grid overflow-hidden rounded-lg bg-[#12302a] text-white md:grid-cols-[1fr_1fr]"
      >
        <div className="flex flex-col items-start justify-center p-6 sm:p-10">
          <h2 className="painted text-4xl sm:text-5xl">Drive the bus</h2>
          <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-white/80">
            Write a program that steers a bus through town, picks up everyone waiting, and reaches
            the last stop.
          </p>
          <span className="button mt-7 h-12 bg-[#ffc629] px-6 text-lg text-[#12302a] group-hover:bg-white">
            {drives.length ? 'Keep driving' : 'Start the engine'}
          </span>
          <p className="mt-4 text-white/80">
            {drives.length} of {DRIVE_LEVELS.length} roads done
          </p>
        </div>
        <DriveBoard map={SHOWN.map} scene={SHOWN.scene} step={PARKED} className="order-first w-full md:order-none" />
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <GameCard
          href="/games/order"
          title="Put the lines in order"
          text="A whole program, shuffled. Rebuild it so it runs."
          progress={`${orders.length} of ${ORDER_PUZZLES.length} puzzles done`}
        >
          <div className="space-y-2 font-mono text-[15px]">
            {['n = n - 1', 'n = 3', 'എന്ത് (n > 0) {'].map((line, i) => (
              <p key={line} className="w-fit rounded border border-l-8 border-l-[#ffc629] bg-surface px-3 py-1.5" style={{ marginLeft: [36, 0, 18][i] }}>
                <HighlightedCode code={line} />
              </p>
            ))}
          </div>
        </GameCard>
        <GameCard
          href="/games/guess"
          title="What will it show?"
          text="Read a short program and choose its output."
          progress={best.guess ? `Best score ${best.guess} of ${GUESS_QUESTIONS.length}` : `${GUESS_QUESTIONS.length} questions`}
        >
          <div className="dark rounded bg-[#12302a] p-1">
            <pre className="rounded-sm border-2 border-[#ffc629] px-4 py-2 font-mono text-lg text-white"><HighlightedCode code="കാണിക്കുക(17 % 5)" /></pre>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 font-mono font-bold">
            {['3', '2', '3.4', '12'].map((option, i) => (
              <span key={option} className="flex overflow-hidden rounded border bg-surface">
                <span className="w-3.5 border-r border-dashed border-[#12302a]/40" style={{ backgroundColor: ['#f7b6cc', '#ffd86b', '#a9d9a0', '#9fd0e6'][i] }} />
                <span className="flex-1 py-1.5 text-center">{option}</span>
              </span>
            ))}
          </div>
        </GameCard>
        <GameCard
          href="/games/words"
          title="Match the words"
          text="Pair each Malayalam keyword with what it does, against the clock."
          progress={best.words ? `Best time ${best.words} seconds` : 'Six pairs a round'}
        >
          <div className="grid grid-cols-2 gap-2.5">
            {[['എങ്കിൽ', 'both are true', '#ffd86b'], ['കൂടെ', 'when this is true', '#f7b6cc']].map(([word, meaning, paper]) => (
              <Fragment key={word}>
                <span lang="ml" className="painted flex items-center justify-center rounded border-4 border-t-[10px] border-[#12302a] border-t-[#1b7143] bg-[#fff3cf] py-1.5 text-lg text-[#12302a]">{word}</span>
                <span className="flex overflow-hidden rounded border bg-surface leading-tight">
                  <span className="w-3.5 shrink-0 border-r border-dashed border-[#12302a]/40" style={{ backgroundColor: paper }} />
                  <span className="self-center px-2.5 py-1.5">{meaning}</span>
                </span>
              </Fragment>
            ))}
          </div>
        </GameCard>
      </div>
    </main>
  );
}

function GameCard({
  href,
  title,
  text,
  progress,
  children,
}: Readonly<{ href: string; title: string; text: string; progress: string; children: React.ReactNode }>) {
  return (
    <Link href={href} className="group flex flex-col overflow-hidden rounded-lg border bg-surface hover:border-ink">
      <div aria-hidden="true" className="flex h-44 flex-col justify-center overflow-hidden bg-sunken px-6">
        {children}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="painted text-2xl group-hover:underline">{title}</h2>
        <p className="mt-2 text-lg leading-relaxed text-soft">{text}</p>
        <p className="mt-auto pt-4 font-semibold">{progress}</p>
      </div>
    </Link>
  );
}
