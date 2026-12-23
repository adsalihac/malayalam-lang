import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LevelPicker({
  levels,
  current,
  done,
  onPick,
}: Readonly<{
  levels: { id: string; en: string }[];
  current: string;
  done: string[];
  onPick: (id: string) => void;
}>) {
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label="Levels">
      {levels.map((level, i) => {
        const isDone = done.indexOf(level.id) !== -1;
        return (
          <li key={level.id}>
            <button
              type="button"
              onClick={() => onPick(level.id)}
              aria-current={level.id === current ? 'step' : undefined}
              aria-label={`Level ${i + 1}: ${level.en}${isDone ? ', done' : ''}`}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded border-2 bg-surface font-bold hover:border-ink',
                isDone && 'border-leaf text-leaf',
                level.id === current && 'border-bus bg-bus text-white hover:border-bus'
              )}
            >
              {isDone && level.id !== current ? <Check className="h-5 w-5" strokeWidth={3} /> : i + 1}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
