'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Compiler, convertScript } from '@malayalamlang/core';
import { HighlightedCode } from '@/components/HighlightedCode';
import { cn } from '@/lib/utils';

const PROGRAM = `ഫങ്ക്ഷൻ നിരക്ക്(km) {
  എങ്കിൽ (km <= 2) {
    മടങ്ങി 10
  }
  മടങ്ങി 10 + (km - 2) * 2
}

കാണിക്കുക("കൊച്ചി", നിരക്ക്(12))
കാണിക്കുക("ആലുവ", നിരക്ക്(2))`;

const VIEWS = [
  { id: 'malayalam', label: 'മലയാളം', code: PROGRAM },
  { id: 'manglish', label: 'Manglish', code: convertScript(PROGRAM, 'manglish') },
  { id: 'javascript', label: 'JavaScript', code: (new Compiler().compile(PROGRAM).code ?? '').trim() },
];

/** The same program in all three spellings, and the tickets it prints. */
export function ProgramViews() {
  const [current, setCurrent] = useState(VIEWS[0].id);

  return (
    <div className="grid overflow-hidden rounded-lg bg-[#12302a] text-white lg:grid-cols-[3fr_2fr]">
      <div className="dark min-w-0 p-5 text-white sm:p-8">
        <div role="group" aria-label="Show the program in" className="flex flex-wrap gap-2">
          {VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              aria-pressed={current === view.id}
              onClick={() => setCurrent(view.id)}
              className={cn(
                'h-10 rounded px-4 font-semibold outline-white',
                current === view.id ? 'bg-[#ffc629] text-[#12302a]' : 'bg-white/10 hover:bg-white/20'
              )}
            >
              {view.label}
            </button>
          ))}
        </div>
        {/* All three share one cell, so switching never moves the page. */}
        <div className="mt-6 grid">
          {VIEWS.map((view) => (
            <pre
              key={view.id}
              aria-hidden={current !== view.id}
              className={cn(
                'col-start-1 row-start-1 min-w-0 overflow-x-auto font-mono text-base leading-8 sm:text-lg sm:leading-9',
                current !== view.id && 'invisible'
              )}
            >
              <HighlightedCode code={view.code} />
            </pre>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-6 bg-[#c8231f] px-5 py-10">
        {[
          { to: 'കൊച്ചി', fare: 30, paper: '#ffd86b', tilt: '-rotate-3' },
          { to: 'ആലുവ', fare: 10, paper: '#f7b6cc', tilt: 'rotate-2' },
        ].map((ticket) => (
          <div
            key={ticket.to}
            className={cn('flex w-full max-w-[320px] items-center justify-between gap-4 px-7 py-5 text-[#12302a] shadow-[0_6px_0_rgb(0_0_0/.18)]', ticket.tilt)}
            style={{
              backgroundColor: ticket.paper,
              // Perforated ends
              maskImage: 'radial-gradient(circle 5px at 0 8px, transparent 98%, #000), radial-gradient(circle 5px at 100% 8px, transparent 98%, #000)',
              maskSize: '51% 16px',
              maskPosition: 'left, right',
              maskRepeat: 'repeat-y',
            }}
          >
            <span lang="ml" className="painted text-3xl">{ticket.to}</span>
            <span className="painted text-5xl">{ticket.fare}</span>
          </div>
        ))}
        <Link href="/play" className="button h-12 bg-white px-6 text-lg text-[#12302a] outline-white hover:bg-[#fff3cf]">
          Write your own
        </Link>
      </div>
    </div>
  );
}
