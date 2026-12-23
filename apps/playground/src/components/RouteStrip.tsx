import { Check, X } from 'lucide-react';
import { LineBus } from '@/components/art/LineBus';
import { Cloud, House, Palm } from '@/components/art/Scenery';
import { cn } from '@/lib/utils';

export interface Stop {
  label: string;
  state?: 'done' | 'missed';
}

const FIRST = 4;
const LAST = 96;

/** How far across the page stop `i` of `count` is, as a percentage. */
export const placeOf = (i: number, count: number) => FIRST + (Math.min(i, count - 1) * (LAST - FIRST)) / (count - 1);

/** A road across the page with a stop for each step, and the bus waiting at one of them. */
export function RouteStrip({
  stops,
  at,
  label,
  onPick,
  className,
}: Readonly<{ stops: Stop[]; at: number; label: string; onPick?: (index: number) => void; className?: string }>) {
  const place = (i: number) => placeOf(i, stops.length);

  return (
    <nav aria-label={label} className={cn('relative h-[126px] shrink-0 overflow-hidden bg-sky', className)}>
      <div className="stars absolute inset-0" />
      <svg aria-hidden="true" viewBox="0 0 1400 126" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <Cloud x={180} y={18} scale={0.42} />
        <Cloud x={720} y={12} scale={0.5} />
        <Cloud x={1130} y={24} scale={0.4} />
        <path d="M0 60C120 20 260 30 380 62C540 14 700 24 860 60C1020 20 1240 20 1400 54V126H0Z" className="fill-hill-far" />
        <path d="M0 74C200 50 400 60 600 74C800 54 1100 54 1400 72V126H0Z" className="fill-hill-near" />
        <House x={270} y={72} scale={0.5} />
        <House x={960} y={72} scale={0.5} />
        <Palm x={150} y={70} scale={0.215} />
        <Palm x={176} y={70} scale={0.17} lean={-20} />
        <Palm x={650} y={70} scale={0.215} />
        <Palm x={1090} y={70} scale={0.215} />
        <Palm x={1116} y={70} scale={0.17} lean={-20} />
        <Palm x={1310} y={70} scale={0.215} />
        <rect y="68" width="1400" height="60" className="fill-road" />
      </svg>
      <span className="absolute inset-x-0 bottom-[21px] h-[3px] bg-[#5d7871]" />
      <span className="absolute bottom-5 left-0 h-[5px] bg-sun transition-[width] duration-700" style={{ width: `${place(at)}%` }} />
      <ol>
        {stops.map((stop, i) => {
          const here = i === at;
          const Dot = onPick ? 'button' : 'span';
          return (
            <li key={i} className="absolute bottom-2 -translate-x-1/2" style={{ left: `${place(i)}%` }}>
              <Dot
                {...(onPick && { type: 'button' as const, onClick: () => onPick(i), title: stop.label })}
                aria-current={here ? 'step' : undefined}
                className={cn(
                  // The ring outside the dot is part of the target, so it is easy to hit.
                  'relative grid h-7 w-7 place-items-center rounded-full text-[15px] font-extrabold outline-white before:absolute before:-inset-2',
                  stop.state === 'done' ? 'bg-sun text-paint' : stop.state === 'missed' ? 'bg-[#f29b90] text-paint' : 'bg-white text-paint',
                  here && 'bg-bus text-white'
                )}
              >
                <span className="sr-only">{stop.label}{stop.state && `, ${stop.state}`}</span>
                <span aria-hidden="true">
                  {here || !stop.state ? i + 1 : stop.state === 'done' ? <Check className="h-[17px] w-[17px]" strokeWidth={3} /> : <X className="h-[17px] w-[17px]" strokeWidth={3} />}
                </span>
              </Dot>
            </li>
          );
        })}
      </ol>
      {/* Kept whole at either end of the road */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 w-[max(92px,14%)] -translate-x-1/2 transition-[left] duration-700"
        style={{ left: `clamp(max(50px, 7.4%), ${place(at)}%, calc(100% - max(50px, 7.4%)))` }}
      >
        <LineBus className="block w-full" />
      </span>
    </nav>
  );
}
