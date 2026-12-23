import type { Problem } from '@/lib/errorHelp';
import { Verdict } from './Verdict';

export function ProblemCard({
  problem,
  onGoTo,
  onFix,
}: Readonly<{
  problem: Problem;
  onGoTo: (line: number, column: number) => void;
  onFix: (from: string, to: string) => void;
}>) {
  const { ml, en, line, column = 1, suggestion } = problem;
  const wrongWord = suggestion && /‘(.+?)’/.exec(en)?.[1];

  return (
    <Verdict
      kind="bad"
      title={<span lang="ml" className="text-[22px]">{ml}</span>}
      action={
        (line || wrongWord) && (
          <>
            {suggestion && wrongWord && (
              <button type="button" className="button button-bus" onClick={() => onFix(wrongWord, suggestion)}>
                Change to {suggestion}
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
