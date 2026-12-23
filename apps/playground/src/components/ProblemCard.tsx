import type { Problem } from '@/lib/errorHelp';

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
    <div role="alert" className="rounded-lg border border-bus bg-bus/[0.07] p-4">
      <p lang="ml" className="text-lg font-semibold leading-snug">{ml}</p>
      <p className="mt-1 text-soft">{en}</p>
      {(line || wrongWord) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestion && wrongWord && (
            <button type="button" className="button button-bus h-9" onClick={() => onFix(wrongWord, suggestion)}>
              Change to {suggestion}
            </button>
          )}
          {line && (
            <button type="button" className="button button-plain h-9" onClick={() => onGoTo(line, column)}>
              Go to line {line}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
