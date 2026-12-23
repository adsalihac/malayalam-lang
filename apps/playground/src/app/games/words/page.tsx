'use client';

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { KEYWORDS, type Keyword } from '@malayalamlang/core';
import { GameTop } from '@/components/games/GameTop';
import { RouteStrip } from '@/components/games/RouteStrip';
import { RoundTabs } from '@/components/games/RoundTabs';
import { Ticket, WindowTile } from '@/components/games/Ticket';
import { useProgress } from '@/hooks/useProgress';
import { shuffle } from '@/lib/games/shuffle';
import { WORD_ROUNDS, type WordRound } from '@/lib/games/words';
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
      <GameTop title="Match the words">
        <RoundTabs rounds={WORD_ROUNDS} current={currentId} done={done} onPick={setCurrentId} />
      </GameTop>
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
  const bestKey = `words-best:${kind.id}`;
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

  return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <RouteStrip total={PAIRS} at={matched.length} celebrate={finished} label={`${matched.length} of ${PAIRS} pairs matched`} />
        <div className="mt-6 flex items-start justify-between gap-6 text-lg">
          <p className="text-soft">
            {finished ? 'All six matched.' : `Choose a word in a bus window, then ${kind.hint}. The clock starts with your first tap.`}
          </p>
          <p className="shrink-0 text-right font-semibold tabular-nums">
            {seconds} s
            {best !== undefined && <span className="block text-base font-normal text-soft">best {best} s</span>}
          </p>
        </div>
        {round && (
          // One grid, so a word and the ticket beside it are always the same height.
          <div className="mt-5 grid auto-rows-[minmax(68px,auto)] grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-8">
            {round.words.map((k, i) => {
              const other = round.meanings[i];
              const isMatched = (js: string) => matched.indexOf(js) !== -1;
              return (
                <Fragment key={k.js}>
                  <WindowTile
                    disabled={wrong || isMatched(k.js)}
                    aria-pressed={word === k.js}
                    onClick={() => pick(k.js, meaning)}
                    state={isMatched(k.js) ? 'shut' : word === k.js ? (wrong ? 'wrong' : 'chosen') : 'plain'}
                  >
                    {k.ml}
                  </WindowTile>
                  <Ticket
                    n={i}
                    stub={i + 1}
                    disabled={wrong || isMatched(other.js)}
                    aria-pressed={meaning === other.js}
                    onClick={() => pick(word, other.js)}
                    state={isMatched(other.js) ? 'faded' : meaning === other.js ? (wrong ? 'wrong' : 'chosen') : 'plain'}
                    className={cn('text-lg leading-tight', kind.mono && 'font-mono')}
                  >
                    <span className="min-w-0 break-words">{kind.match(other)}</span>
                  </Ticket>
                </Fragment>
              );
            })}
          </div>
        )}
        <div role="status">
          {finished && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <p className="mr-auto text-xl font-bold">
                {seconds} seconds, {slips === 0 ? 'no slips' : slips === 1 ? '1 slip' : `${slips} slips`}
              </p>
              <button type="button" className="button button-plain h-12 px-6 text-lg" onClick={again}>New words</button>
              {next ? (
                <button type="button" className="button button-bus h-12 px-6 text-lg" onClick={() => onNext(next.id)}>
                  Next round: {next.en}
                </button>
              ) : (
                <Link href="/games" className="button button-bus h-12 px-6 text-lg">More games</Link>
              )}
            </div>
          )}
        </div>
      </main>
  );
}
