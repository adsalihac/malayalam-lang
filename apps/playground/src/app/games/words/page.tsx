'use client';

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { KEYWORDS, type Keyword } from '@malayalamlang/core';
import { GameBar, RoundTabs } from '@/components/games/GameBar';
import { RouteStrip } from '@/components/RouteStrip';
import { Verdict } from '@/components/Verdict';
import { useProgress } from '@/hooks/useProgress';
import { shuffle } from '@/lib/games/shuffle';
import { bestTimeKey, WORD_ROUNDS, type WordRound } from '@/lib/games/words';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';

const PAIRS = 6;

interface Pairs {
  words: Keyword[];
  meanings: Keyword[];
}

const newPairs = (): Pairs => {
  const words = shuffle(KEYWORDS).slice(0, PAIRS);
  return { words, meanings: shuffle(words) };
};

export default function WordsPage() {
  const [done, complete] = useProgress('words');
  const [currentId, setCurrentId] = useState(WORD_ROUNDS[0].id);
  const index = WORD_ROUNDS.findIndex((r) => r.id === currentId);

  return (
    <>
      <GameBar title="Match the words">
        <RoundTabs rounds={WORD_ROUNDS} current={currentId} done={done} onPick={setCurrentId} />
      </GameBar>
      <Matching
        key={currentId}
        kind={WORD_ROUNDS[index]}
        next={WORD_ROUNDS[index + 1]}
        onComplete={complete}
        onNext={setCurrentId}
      />
    </>
  );
}

function Matching({
  kind,
  next,
  onComplete,
  onNext,
}: Readonly<{ kind: WordRound; next?: WordRound; onComplete: (id: string) => void; onNext: (id: string) => void }>) {
  const bestKey = bestTimeKey(kind.id);
  const [round, setRound] = useState<Pairs>();
  const [word, setWord] = useState<string>();
  const [meaning, setMeaning] = useState<string>();
  const [matched, setMatched] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const [seconds, setSeconds] = useState(0);
  const [best, setBest] = useState<number>();

  useEffect(() => {
    setRound(newPairs());
    setBest(Number(storage.get(bestKey)) || undefined);
  }, [bestKey]);

  const finished = matched.length === PAIRS;
  const wrong = word !== undefined && meaning !== undefined && word !== meaning;

  // The clock starts with the first tap.
  useEffect(() => {
    if (startedAt === undefined || finished) return undefined;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250);
    return () => clearInterval(timer);
  }, [startedAt, finished]);

  // Leave a wrong pair on show for a moment, then let go of it.
  useEffect(() => {
    if (!wrong) return undefined;
    const timer = setTimeout(() => {
      setWord(undefined);
      setMeaning(undefined);
    }, 700);
    return () => clearTimeout(timer);
  }, [wrong]);

  const pick = (nextWord?: string, nextMeaning?: string) => {
    const began = startedAt ?? Date.now();
    setStartedAt(began);
    if (nextWord === undefined || nextMeaning === undefined || nextWord !== nextMeaning) {
      setWord(nextWord);
      setMeaning(nextMeaning);
      if (nextWord !== undefined && nextMeaning !== undefined) setSlips(slips + 1);
      return;
    }
    setWord(undefined);
    setMeaning(undefined);
    setMatched(matched.concat(nextWord));
    if (matched.length + 1 === PAIRS) {
      const time = Math.max(1, Math.round((Date.now() - began) / 1000));
      setSeconds(time);
      onComplete(kind.id);
      if (best === undefined || time < best) {
        setBest(time);
        storage.set(bestKey, String(time));
      }
    }
  };

  const again = () => {
    setRound(newPairs());
    setWord(undefined);
    setMeaning(undefined);
    setMatched([]);
    setSlips(0);
    setStartedAt(undefined);
    setSeconds(0);
  };

  const isMatched = (js: string) => matched.indexOf(js) !== -1;
  const tile = (js: string, chosen: boolean, paper: string) =>
    cn(
      'flex min-h-[64px] w-full items-center px-4 py-2.5 text-left text-paint !outline-paint -outline-offset-4 enabled:hover:brightness-95 sm:min-h-[70px] sm:px-6',
      paper,
      chosen && (wrong ? 'bg-[#f29b90]' : 'bg-white shadow-[inset_0_0_0_5px_#10231e]'),
      isMatched(js) && 'bg-white/15 text-white line-through'
    );

  return (
    <main className="board flex flex-1 flex-col bg-[#cf2620] text-white">
      <RouteStrip
        stops={Array.from({ length: PAIRS }, (_, i) => ({ label: `Pair ${i + 1}`, state: i < matched.length ? 'done' : undefined }))}
        at={matched.length}
        label={`${matched.length} of ${PAIRS} pairs matched`}
      />
      <div className="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-end justify-between gap-6">
          <p className="max-w-[46ch] text-lg leading-relaxed sm:text-xl">
            {finished ? 'All six matched.' : `Choose a Malayalam word, then ${kind.hint}. The clock starts with your first tap.`}
          </p>
          <p className="shrink-0 text-right tabular-nums">
            <span className="painted block text-5xl">{seconds} s</span>
            {best !== undefined && <span className="text-lg">best {best} s</span>}
          </p>
        </div>
        {round && (
          // One grid, so the two tiles in a row are always the same height.
          <div className="mt-6 grid grid-cols-2 gap-0.5">
            {round.words.map((k, i) => {
              const other = round.meanings[i];
              return (
                <Fragment key={k.js}>
                  <button
                    type="button"
                    lang="ml"
                    disabled={wrong || isMatched(k.js)}
                    aria-pressed={word === k.js}
                    onClick={() => pick(k.js, meaning)}
                    className={cn('painted text-[22px] sm:text-[28px]', tile(k.js, word === k.js, 'bg-paper-yellow'))}
                  >
                    {k.ml}
                  </button>
                  <button
                    type="button"
                    disabled={wrong || isMatched(other.js)}
                    aria-pressed={meaning === other.js}
                    onClick={() => pick(word, other.js)}
                    className={cn('text-lg leading-tight sm:text-xl', kind.mono && 'font-mono', tile(other.js, meaning === other.js, 'bg-[#f2f5f3]'))}
                  >
                    <span className="min-w-0 break-words">{kind.match(other)}</span>
                  </button>
                </Fragment>
              );
            })}
          </div>
        )}
      </div>
      {finished && (
        <Verdict
          kind="good"
          title={`${seconds} seconds`}
          action={
            <>
              <button type="button" className="button button-quiet" onClick={again}>New words</button>
              {next ? (
                <button type="button" className="button button-bus h-14 px-6 text-[19px]" onClick={() => onNext(next.id)}>
                  Next round: {next.en}
                </button>
              ) : (
                <Link href="/games" className="button button-bus h-14 px-6 text-[19px]">More games</Link>
              )}
            </>
          }
        >
          {slips === 0 ? 'No slips.' : slips === 1 ? '1 slip.' : `${slips} slips.`}
        </Verdict>
      )}
    </main>
  );
}
