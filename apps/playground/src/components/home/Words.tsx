'use client';

import { useState } from 'react';
import { KEYWORDS } from '@malayalamlang/core';
import { MEANINGS } from '@/lib/meanings';
import { cn } from '@/lib/utils';

/** The words a first program needs, then the rest. */
const FIRST = ['print', 'if', 'else', 'while', 'for', 'function', 'return', 'and'];
const ORDERED = [
  ...FIRST.map((js) => KEYWORDS.find((k) => k.js === js)!),
  ...KEYWORDS.filter((k) => FIRST.indexOf(k.js) === -1),
];
const PAPER = ['bg-paper-yellow', 'bg-paper-pink', 'bg-paper-green', 'bg-paper-blue', 'bg-paper-green', 'bg-paper-blue', 'bg-paper-yellow', 'bg-paper-pink'];

export function Words() {
  const [all, setAll] = useState(false);

  return (
    <section className="bg-surface">
      <div className="page flex flex-wrap items-center justify-between gap-4 pb-9 pt-[72px]">
        <h2 className="heading">Sixteen words, that’s the lot</h2>
        <button type="button" className="button button-plain" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Show the first eight' : 'See all sixteen'}
        </button>
      </div>
      <ul className="grid text-paint sm:grid-cols-2 lg:grid-cols-4">
        {ORDERED.slice(0, all ? undefined : FIRST.length).map((k, i) => (
          <li key={k.js} className={cn('flex flex-col px-6 py-7 sm:py-9 lg:px-[clamp(1.5rem,3vw,2.75rem)]', PAPER[i % PAPER.length])}>
            <span lang="ml" className="painted text-[clamp(2rem,2.9vw,2.6rem)] !leading-tight">{k.ml}</span>
            <span className="font-mono text-[17px]">{k.manglish}</span>
            <span className="mt-3 text-[19px] sm:mt-[18px]">{MEANINGS[k.js]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
