import { Wrench } from 'lucide-react';
import type { Problem } from '@/lib/errorHelp';
import { replaceWord } from '@/lib/replaceWord';
import { Verdict } from './Verdict';

export function ProblemCard({
  problem,
  code,
  onChange,
  onGoTo,
}: Readonly<{
  problem: Problem;
  /** The program the problem is in, and how to put a repaired one in its place. */
  code: string;
  onChange: (code: string) => void;
  onGoTo: (line: number, column: number) => void;
}>) {
  const { ml, en, line, column = 1, suggestion, fix } = problem;
  const wrongWord = suggestion && /‘(.+?)’/.exec(en)?.[1];

  return (
    <Verdict
      kind="bad"
      title={<span lang="ml" className="text-[22px]">{ml}</span>}
      action={
        (line || wrongWord || fix) && (
          <>
            {fix && (
              <button type="button" className="button button-bus" onClick={() => onChange(fix.code)}>
                <Wrench className="h-[18px] w-[18px]" aria-hidden="true" /> {fix.label}
              </button>
            )}
            {suggestion && wrongWord && (
              <button type="button" className="button button-bus" onClick={() => onChange(replaceWord(code, wrongWord, suggestion))}>
                <Wrench className="h-[18px] w-[18px]" aria-hidden="true" /> Change to {suggestion}
              </button>
            )}
            {line && (
              <button type="button" className="button button-quiet" onClick={() => onGoTo(line, column)}>
                Go to line {line}
              </button>
            )}
          </>
        )
      }
    >
      {en}
    </Verdict>
  );
}
