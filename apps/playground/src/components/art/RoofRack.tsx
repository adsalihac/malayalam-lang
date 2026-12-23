import { Passenger, type PassengerName } from '@/components/art/Crew';
import { Luggage } from '@/components/art/Luggage';
import { Cloud, Palm } from '@/components/art/Scenery';
import type { Carried } from '@/lib/trace';
import { cn } from '@/lib/utils';

const KINDS = ['trunk', 'case', 'sack'] as const;
/** Where each kind of bag has room for a name, and how wide it may grow. */
const NAME_AT = { trunk: -28, case: -54, sack: -34 };
const MOST = { trunk: 'max-w-[190px]', case: 'max-w-[150px]', sack: 'max-w-[140px]' };
const MOST_SMALL = { trunk: 'max-w-[132px]', case: 'max-w-[106px]', sack: 'max-w-[98px]' };
const RIDERS: PassengerName[] = ['ammamma', 'kid', 'chechi', 'student', 'chettan'];
/** More bags than this would not fit on the roof. */
export const ROOF_HOLDS = 4;

const short = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1)}…` : text);

/**
 * A bus seen from the side with the program's named values riding on its roof
 * as tagged luggage. The bag that just changed says what it held before.
 */
export function RoofRack({ carried, small = false, className }: Readonly<{ carried: Carried[]; /** Smaller bags, for a short box. */ small?: boolean; className?: string }>) {
  const bags = carried.slice(0, ROOF_HOLDS);
  return (
    <div className={cn('day relative overflow-hidden bg-sky text-paint', className)}>
      <svg aria-hidden="true" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <circle cx="540" cy="52" r="30" className="fill-sun" />
        <Cloud x={70} y={30} scale={0.5} />
        <Cloud x={330} y={14} scale={0.4} />
        <path d="M0 190C90 140 190 150 280 186C380 140 480 146 600 180V300H0Z" className="fill-hill-far" />
        <path d="M0 226C130 196 260 204 380 226C470 204 540 204 600 220V300H0Z" className="fill-hill-near" />
        <Palm x={566} y={262} scale={0.5} />
        <rect y="262" width="600" height="38" className="fill-road" />
        <path d="M0 284H600" stroke="#ffc629" strokeWidth="3" strokeDasharray="14 12" opacity=".7" />
      </svg>

      <div className="absolute inset-x-[4%] bottom-[10px]">
        <ul aria-label="What the program is carrying" className="flex min-h-[70px] items-end justify-center gap-[6%] pl-[2%] pr-[14%]">
          {bags.map((bag, i) => {
            const kind = KINDS[i % KINDS.length];
            return (
              <li key={bag.name} className={cn('relative min-w-0 flex-1', (small ? MOST_SMALL : MOST)[kind])}>
                <span className="absolute bottom-[58%] left-[56%] z-[1] flex flex-col items-start">
                  {(bag.fresh || bag.was !== undefined) && (
                    <span className="whitespace-nowrap bg-paint px-1.5 text-[15px] font-bold text-white">
                      {bag.fresh ? 'new' : `was ${short(bag.was ?? '', 8)}`}
                    </span>
                  )}
                  <span lang="ml" className={cn('-rotate-3 whitespace-nowrap px-2 py-0.5 font-mono text-[17px] font-semibold ring-2 ring-paint', bag.fresh || bag.was !== undefined ? 'bg-sun' : 'bg-white')}>
                    {short(bag.value, 10)}
                  </span>
                </span>
                <svg viewBox="-100 -128 200 128" role="img" aria-label={`${bag.name} holds ${bag.value}`} className="block w-full">
                  <Luggage kind={kind} />
                  <text y={NAME_AT[kind]} textAnchor="middle" fontSize="24" fill={kind === 'sack' ? '#10231e' : '#fff'} className="painted">{short(bag.name, 9)}</text>
                </svg>
              </li>
            );
          })}
          {bags.length === 0 && <li className="self-center pb-6 text-[17px] font-semibold">The roof is empty. Nothing has a name yet.</li>}
        </ul>
        {/* The rack's rail and posts */}
        <div aria-hidden="true" className="relative mx-[3%] h-[14px] border-t-4 border-paint">
          {[0, 20, 40, 60, 80, 100].map((at) => (
            <span key={at} className="absolute top-0 h-full w-1 -translate-x-1/2 bg-paint" style={{ left: `${at}%` }} />
          ))}
        </div>
        <div aria-hidden="true" className="relative h-[104px] overflow-hidden rounded-b-[10px] rounded-tl-[20px] rounded-tr-[28px]" style={{ background: 'var(--bus-paint, #c8231f)' }}>
          <div className="absolute inset-x-0 top-[60px] grid h-[22px] place-items-center bg-sun">
            <span lang="ml" className="painted text-[15px] text-bus">മലയാളം</span>
          </div>
          <div className="absolute inset-y-0 left-[4%] right-[16%] flex justify-between pt-[10px]">
            {RIDERS.map((who, i) => (
              <svg key={who} viewBox="-44 -84 88 58" className={cn('h-[42px] w-[17%] rounded-[5px] bg-[#d9f0f7] ring-[3px] ring-paint', i > 2 && 'hidden sm:block')} preserveAspectRatio="xMidYMax slice">
                <Passenger who={who} />
              </svg>
            ))}
          </div>
          <span className="absolute right-[4%] top-[10px] h-[94px] w-[9%] rounded-t-[5px] bg-road ring-[3px] ring-paint" />
        </div>
        <div aria-hidden="true" className="relative -mt-[18px] flex h-[40px] justify-between px-[12%]">
          {[0, 1].map((wheel) => (
            <span key={wheel} className="grid h-[40px] w-[40px] place-items-center rounded-full bg-paint">
              <span className="h-[15px] w-[15px] rounded-full bg-sun" />
            </span>
          ))}
        </div>
      </div>
      {carried.length > ROOF_HOLDS && (
        <p className="absolute left-3 top-2 bg-white px-2 py-0.5 text-[15px] font-bold">+{carried.length - ROOF_HOLDS} more inside the bus</p>
      )}
    </div>
  );
}
