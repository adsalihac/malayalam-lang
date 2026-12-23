'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Compiler, convertScript } from '@malayalamlang/core';
import { HighlightedCode } from '@/components/HighlightedCode';
import { cn } from '@/lib/utils';
import { BusTicket } from './BusTicket';

const PROGRAM = `ഫങ്ക്ഷൻ നിരക്ക്(km) {
  എങ്കിൽ (km <= 2) {
    മടങ്ങി 10
  }
  മടങ്ങി 10 + (km - 2) * 2
}
കാണിക്കുക(നിരക്ക്(12))`;

const VIEWS = [
  { id: 'malayalam', label: 'മലയാളം', code: PROGRAM },
  { id: 'manglish', label: 'Manglish', code: convertScript(PROGRAM, 'manglish') },
  { id: 'javascript', label: 'JavaScript', code: (new Compiler().compile(PROGRAM).code ?? '').trim() },
];

/** The same fare rule the program works out. */
const fare = (km: number) => (km <= 2 ? 10 : 10 + (km - 2) * 2);
const TRIP = 12;

/** One program in all three spellings, the ticket it prints, and the fare chart. */
export function ProgramViews() {
  const [current, setCurrent] = useState(VIEWS[0].id);

  return (
    <section className="board bg-board text-[#eaf3ee]">
      <div className="page grid gap-x-16 gap-y-9 py-20 lg:grid-cols-[352px_minmax(0,1fr)_280px]">
        <div className="flex flex-col items-start gap-5">
          <h2 className="heading">One program, three spellings</h2>
          <p className="max-w-[34ch] text-xl leading-relaxed text-white/80">
            This one works out a bus fare. Write in Malayalam or Manglish; it runs as JavaScript.
          </p>
          <div role="group" aria-label="Show the program in" className="flex flex-wrap gap-1">
            {VIEWS.map((view) => (
              <button
                key={view.id}
                type="button"
                aria-pressed={current === view.id}
                onClick={() => setCurrent(view.id)}
                className={cn('h-12 rounded px-4 text-lg font-bold', current === view.id ? 'bg-sun text-paint' : 'hover:bg-white/10')}
              >
                {view.label}
              </button>
            ))}
          </div>
          <Link href="/play" className="button button-white mt-3">
            Open the playground <ArrowRight className="h-[18px] w-[18px]" />
          </Link>
        </div>
        {/* All three share one cell, so switching never moves the page. */}
        <div className="grid min-w-0">
          {VIEWS.map((view) => (
            <pre
              key={view.id}
              aria-hidden={current !== view.id}
              className={cn('col-start-1 row-start-1 min-w-0 overflow-x-auto font-mono text-lg leading-10 sm:text-[21px]', current !== view.id && 'invisible')}
            >
              <HighlightedCode code={view.code} />
            </pre>
          ))}
        </div>
        <div className="max-w-[320px]">
          <BusTicket from="കൊച്ചി" to="ആലുവ" fare={`₹${fare(TRIP)}`} number="004512" note={<>{TRIP} km<br />1 seat</>} />
          <p className="mt-3.5 text-lg leading-relaxed text-white/80">Run it, and the conductor prints your fare.</p>
        </div>
      </div>
      <dl aria-label="Fare chart" className="grid grid-cols-3 text-center text-paint md:grid-cols-6">
        {[2, 4, 6, 8, 10, 12].map((km, i) => (
          <div key={km} className={cn('px-2 py-3.5', km === TRIP ? 'bg-sun' : i % 2 ? 'bg-[#f2f5f3]' : 'bg-white')}>
            <dt className="text-[17px]">{km} km</dt>
            <dd className="painted text-[32px] !leading-tight">₹{fare(km)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
