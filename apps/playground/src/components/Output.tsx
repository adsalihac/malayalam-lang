'use client';

import { useState } from 'react';
import { CornerDownLeft } from 'lucide-react';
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
  const { lines, status, ms, runs, question } = program;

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
      {question !== undefined && <Question key={lines.length} question={question} onAnswer={program.answer} />}
      <p role="status" className={cn('mt-4 text-[17px]', lines.length > 0 && 'border-t-2 border-dashed border-paint/40 pt-3')}>
        {question !== undefined ? 'Waiting for your answer…' : FOOTERS[status]}
        {status === 'done' && ` in ${Math.max(1, Math.round(ms))} ms`}
      </p>
    </div>
  );
}

/** The program has stopped to ask something; the answer is typed on the ticket. */
function Question({ question, onAnswer }: Readonly<{ question: string; onAnswer: (answer: string) => void }>) {
  const [answer, setAnswer] = useState('');
  return (
    <form
      className="mt-4 bg-paper-yellow p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onAnswer(answer);
      }}
    >
      <label className="block text-xl font-bold">
        <span lang="ml" className="block">{question || 'Type your answer'}</span>
        <span className="mt-2 flex gap-2">
          <input
            autoFocus
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            autoComplete="off"
            className="h-12 min-w-0 flex-1 border-2 border-paint bg-white px-3 text-xl font-normal text-paint"
          />
          <button type="submit" className="button button-ink h-12 shrink-0 px-4">
            Answer <CornerDownLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </span>
      </label>
    </form>
  );
}

export function OutputLines({ lines, className }: Readonly<{ lines: Program['lines']; className?: string }>) {
  return (
    <ol aria-label="Program output" className={cn('leading-normal', className)}>
      {lines.map((line, index) => (
        <li key={index} className={cn('whitespace-pre-wrap break-words', line.kind === 'error' && 'text-[#b81f1a]', line.kind === 'ask' && 'font-normal text-[#1f5a86]')}>
          {line.text || '\u00a0'}
        </li>
      ))}
    </ol>
  );
}
