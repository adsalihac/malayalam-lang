'use client';

import type { Program } from '@/hooks/useProgram';
import { cn } from '@/lib/utils';

const FOOTERS = {
  idle: 'Press Run and whatever your program shows is printed here.',
  running: 'Running…',
  done: 'Finished',
  failed: 'It stopped at the mistake above.',
  stopped: 'Stopped',
};

/** What a program showed, printed on a bus ticket. */
export function OutputTicket({ program }: Readonly<{ program: Program }>) {
  const { lines, status, ms, runs } = program;

  return (
    <div key={runs} className={cn('torn relative bg-white px-6 pb-9 pt-7 text-paint', runs > 0 && 'ticket-print')}>
      <div className="flex justify-between gap-3 border-b-2 border-dashed border-paint/40 pb-3 text-[17px] font-bold">
        <span lang="ml">മലയാളം ബസ്</span>
        {runs > 0 && <span className="font-mono">No. {String(runs).padStart(4, '0')}</span>}
      </div>
      {lines.length > 0 && (
        <OutputLines lines={lines} className={cn('mt-3 font-sans font-bold', lines.length > 6 ? 'text-xl' : 'text-[26px] sm:text-[32px]')} />
      )}
      {status === 'done' && lines.length === 0 && (
        <p className="mt-4 text-lg">
          The program ran but showed nothing. Use <strong lang="ml">കാണിക്കുക</strong> to show a value.
        </p>
      )}
      <p role="status" className={cn('mt-4 text-[17px]', lines.length > 0 && 'border-t-2 border-dashed border-paint/40 pt-3')}>
        {FOOTERS[status]}
        {status === 'done' && ` in ${Math.max(1, Math.round(ms))} ms`}
      </p>
    </div>
  );
}

export function OutputLines({ lines, className }: Readonly<{ lines: Program['lines']; className?: string }>) {
  return (
    <ol aria-label="Program output" className={cn('leading-normal', className)}>
      {lines.map((line, index) => (
        <li key={index} className={cn('whitespace-pre-wrap break-words', line.kind === 'error' && 'text-[#b81f1a]')}>
          {line.text || '\u00a0'}
        </li>
      ))}
    </ol>
  );
}
