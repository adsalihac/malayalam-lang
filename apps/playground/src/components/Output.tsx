'use client';

import type { Program } from '@/hooks/useProgram';
import { cn } from '@/lib/utils';
import { ProblemCard } from './ProblemCard';

const FOOTERS = {
  idle: '',
  running: 'Running…',
  done: 'Finished',
  failed: '',
  stopped: 'Stopped',
};

export function Output({
  program,
  onFix,
  onGoTo,
}: Readonly<{
  program: Program;
  onFix: (from: string, to: string) => void;
  onGoTo: (line: number, column: number) => void;
}>) {
  const { lines, status, problem, ms } = program;

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {problem && <ProblemCard problem={problem} onGoTo={onGoTo} onFix={onFix} />}

      {lines.length > 0 && (
        <ol className="font-mono text-base leading-7" aria-label="Program output">
          {lines.map((line, index) => (
            <li
              key={index}
              className={cn(
                'whitespace-pre-wrap break-words',
                line.kind === 'error' && 'text-bus-text'
              )}
            >
              {line.text || '\u00a0'}
            </li>
          ))}
        </ol>
      )}

      {!problem && status === 'idle' && (
        <p className="text-soft">Press Run and whatever your program shows will appear here.</p>
      )}
      {status === 'done' && lines.length === 0 && (
        <p className="text-soft">
          The program ran but showed nothing. Use <code className="tok-keyword">കാണിക്കുക</code> to show a value.
        </p>
      )}

      <p role="status" className="text-sm text-soft">
        {FOOTERS[status]}
        {status === 'done' && ` in ${Math.max(1, Math.round(ms))} ms`}
      </p>
    </div>
  );
}
