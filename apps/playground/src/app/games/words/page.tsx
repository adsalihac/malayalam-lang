'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { KEYWORDS, type Keyword } from '@malayalamlang/core';
import { GameTop } from '@/components/games/GameTop';
import { MEANINGS } from '@/components/WordList';
import { shuffle } from '@/lib/games/shuffle';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';

const PAIRS = 6;

interface Round {
  words: Keyword[];
  meanings: Keyword[];
}

const newRound = (): Round => {
  const words = shuffle(KEYWORDS).slice(0, PAIRS);
  return { words, meanings: shuffle(words) };
};

export default function WordsPage() {
  const [round, setRound] = useState<Round>();
  const [word, setWord] = useState<string>();
  const [meaning, setMeaning] = useState<string>();
  const [matched, setMatched] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const [seconds, setSeconds] = useState(0);
  const [best, setBest] = useState<number>();

  useEffect(() => {
    setRound(newRound());
    setBest(Number(storage.get('words-best')) || undefined);
  }, []);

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
      if (best === undefined || time < best) {
        setBest(time);
        storage.set('words-best', String(time));
      }
    }
  };

  const again = () => {
    setRound(newRound());
    setWord(undefined);
    setMeaning(undefined);
    setMatched([]);
    setSlips(0);
    setStartedAt(undefined);
    setSeconds(0);
  };

  const tile = (js: string, chosen: boolean) =>
    cn(
      'flex min-h-[60px] w-full items-center rounded border-2 bg-surface px-3 py-2 text-left text-lg leading-tight enabled:hover:border-ink sm:px-5',
      chosen && 'border-ink bg-sunken',
      chosen && wrong && 'border-bus bg-bus/10',
      matched.indexOf(js) !== -1 && 'border-leaf bg-transparent opacity-50'
    );

  return (
    <>
      <GameTop title="Match the words">
        <p className="text-lg font-semibold tabular-nums">
          {seconds} s
          {best !== undefined && <span className="font-normal text-soft"> (best {best} s)</span>}
        </p>
      </GameTop>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <p className="text-lg text-soft">
          {finished ? 'All six matched.' : 'Choose a word, then what it does. The clock starts with your first tap.'}
        </p>
        {round && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5">
            <ul className="space-y-3">
              {round.words.map((k) => (
                <li key={k.js}>
                  <button
                    type="button"
                    disabled={wrong || matched.indexOf(k.js) !== -1}
                    aria-pressed={word === k.js}
                    onClick={() => pick(k.js, meaning)}
                    className={tile(k.js, word === k.js)}
                  >
                    <span lang="ml" className="tok-keyword font-bold">{k.ml}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ul className="space-y-3">
              {round.meanings.map((k) => (
                <li key={k.js}>
                  <button
                    type="button"
                    disabled={wrong || matched.indexOf(k.js) !== -1}
                    aria-pressed={meaning === k.js}
                    onClick={() => pick(word, k.js)}
                    className={tile(k.js, meaning === k.js)}
                  >
                    {MEANINGS[k.js]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div role="status">
          {finished && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <p className="mr-auto text-xl font-bold">
                {seconds} seconds, {slips === 0 ? 'no slips' : slips === 1 ? '1 slip' : `${slips} slips`}
              </p>
              <button type="button" className="button button-bus h-12 px-6 text-lg" onClick={again}>New words</button>
              <Link href="/games" className="button button-plain h-12 px-6 text-lg">More games</Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
