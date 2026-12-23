import Link from 'next/link';
import { ArrowLeft, Check, ChevronDown, Star } from 'lucide-react';
import { Menu, MenuItem } from '@/components/Menu';
import { cn } from '@/lib/utils';

interface Level {
  id: string;
  en: string;
}

type Picking = Readonly<{ current: string; done: string[]; onPick: (id: string) => void }>;

/** Way back, name of the game, and whatever tracks progress in it. */
export function GameBar({ title, hideTitle = false, children }: Readonly<{ title: string; hideTitle?: boolean; children?: React.ReactNode }>) {
  return (
    <div className="flex min-h-[60px] flex-wrap items-center gap-x-1 bg-surface pl-1 pr-3 sm:gap-x-4 sm:pl-4 sm:pr-5">
      <Link href="/games" className="icon-button" aria-label="All games">
        <ArrowLeft className="h-6 w-6" strokeWidth={2.4} />
      </Link>
      <h1 className={cn('painted mr-auto text-2xl', hideTitle && 'sr-only')}>{title}</h1>
      {children}
    </div>
  );
}

/** “Road 8 of 14”, which opens the whole list. */
/** One to three stars, the rest left as outlines. */
export function Stars({ count, className }: Readonly<{ count: number; className?: string }>) {
  return (
    <span role="img" aria-label={`${count} of 3 stars`} className={cn('inline-flex shrink-0 gap-0.5', className)}>
      {[1, 2, 3].map((n) => (
        <Star key={n} className={cn('h-[1em] w-[1em]', n <= count ? 'fill-sun stroke-paint dark-theme:stroke-sun' : 'opacity-40')} strokeWidth={2} aria-hidden="true" />
      ))}
    </span>
  );
}

export function LevelMenu({
  noun,
  levels,
  current,
  done,
  stars,
  onPick,
}: Picking & Readonly<{ noun: string; levels: Level[]; stars?: Record<string, number> }>) {
  const index = levels.findIndex((level) => level.id === current);
  return (
    <Menu
      trigger={
        <button type="button" className="icon-button !gap-1 whitespace-nowrap px-2 text-lg font-bold sm:text-xl">
          {noun} {index + 1} of {levels.length} <ChevronDown className="h-[18px] w-[18px]" aria-label="Choose another" />
        </button>
      }
    >
      {levels.map((level, i) => (
        <MenuItem key={level.id} onSelect={() => onPick(level.id)}>
          <span className="w-6 text-right font-bold">{i + 1}</span>
          <span className={cn('pr-3', level.id === current && 'font-bold')}>{level.en}</span>
          {done.indexOf(level.id) !== -1 &&
            (stars ? (
              <Stars count={stars[level.id] ?? 1} className="ml-auto text-xl" />
            ) : (
              <Check className="ml-auto h-5 w-5 text-leaf" strokeWidth={3} aria-label="Done" />
            ))}
        </MenuItem>
      ))}
    </Menu>
  );
}

/** Named rounds of a game, in the order they get harder. */
export function RoundTabs({ rounds, current, done, onPick }: Picking & Readonly<{ rounds: Level[] }>) {
  return (
    <ol className="-ml-3 flex max-w-full overflow-x-auto sm:ml-0" aria-label="Rounds">
      {rounds.map((round, i) => {
        const isDone = done.indexOf(round.id) !== -1;
        return (
          <li key={round.id}>
            <button
              type="button"
              onClick={() => onPick(round.id)}
              aria-current={round.id === current ? 'step' : undefined}
              className={cn(
                'flex h-[60px] items-center gap-1.5 whitespace-nowrap border-y-[6px] border-transparent px-3 text-[17px] font-bold text-soft -outline-offset-4 hover:text-ink sm:px-4',
                round.id === current && 'border-b-sun text-ink'
              )}
            >
              {isDone ? <Check className="h-[18px] w-[18px] text-leaf" strokeWidth={3} aria-label="Done" /> : `${i + 1}.`} {round.en}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
