import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Named rounds of a game, in the order they get harder. */
export function RoundTabs({
  rounds,
  current,
  done,
  onPick,
}: Readonly<{ rounds: { id: string; en: string }[]; current: string; done: string[]; onPick: (id: string) => void }>) {
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label="Rounds">
      {rounds.map((round, i) => {
        const isDone = done.indexOf(round.id) !== -1;
        return (
          <li key={round.id}>
            <button
              type="button"
              onClick={() => onPick(round.id)}
              aria-current={round.id === current ? 'step' : undefined}
              className={cn(
                'flex h-10 items-center gap-1.5 rounded border-2 bg-surface px-3 font-bold hover:border-ink',
                isDone && 'border-leaf text-leaf',
                round.id === current && 'border-bus bg-bus text-white hover:border-bus'
              )}
            >
              {isDone ? <Check className="h-4 w-4" strokeWidth={3} aria-label="Done" /> : `${i + 1}.`} {round.en}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
