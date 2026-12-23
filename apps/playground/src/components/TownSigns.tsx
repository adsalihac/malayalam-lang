import { Check } from 'lucide-react';
import { placeOf } from '@/components/RouteStrip';
import { cn } from '@/lib/utils';

export interface Town {
  name: string;
  /** Read out in place of the Malayalam name. */
  label: string;
  done: boolean;
}

/** A signboard for every stop, hung above the road at three heights so long names fit. */
export function TownSigns({
  towns,
  at,
  onPick,
  className,
}: Readonly<{ towns: Town[]; at: number; onPick: (index: number) => void; className?: string }>) {
  return (
    <ol aria-label="Districts on the route" className={cn('day relative h-[104px] bg-sky', className)}>
      {towns.map((town, i) => {
        const here = i === at;
        // The signs at either end stay on the page; their posts still stand at the stop.
        const edge = i === 0 ? 'items-start -translate-x-[22px]' : i === towns.length - 1 ? 'items-end -translate-x-[calc(100%-22px)]' : 'items-center -translate-x-1/2';
        return (
          <li key={town.name} className={cn('absolute flex flex-col', edge)} style={{ left: `${placeOf(i, towns.length)}%`, top: 6 + (i % 3) * 30, bottom: 0 }}>
            <button
              type="button"
              lang="ml"
              aria-label={`${town.label}${town.done ? ', done' : ''}`}
              aria-current={here ? 'step' : undefined}
              onClick={() => onPick(i)}
              className={cn(
                'painted relative flex h-[30px] items-center gap-1 whitespace-nowrap px-2 text-[15px] ring-2 ring-paint before:absolute before:-inset-x-1 before:-inset-y-2',
                here ? 'z-[1] h-9 bg-bus px-3 text-[19px] text-white' : town.done ? 'bg-paint text-sun' : 'bg-white text-paint'
              )}
            >
              {town.done && !here && <Check className="h-[13px] w-[13px]" strokeWidth={3.6} />}
              {town.name}
            </button>
            <span aria-hidden="true" className="mx-5 w-1 flex-1 bg-paint" />
          </li>
        );
      })}
    </ol>
  );
}
