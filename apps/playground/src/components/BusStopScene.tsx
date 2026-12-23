import { Passenger } from '@/components/art/Crew';
import { Elephant } from '@/components/art/Elephant';
import { Cloud } from '@/components/art/Scenery';
import { cn } from '@/lib/utils';

const WAITING = ['ammamma', 'student', 'kid'] as const;

/** Three people at a bus stop, beside a sign for the lesson. Fills its box from the ground up. */
export function BusStopScene({ sign, festival = false, className }: Readonly<{ sign: string; /** Adds a temple elephant beside the sign. */ festival?: boolean; className?: string }>) {
  const width = Math.max(120, sign.length * 13 + 44);
  const at = festival ? 364 : 424;
  return (
    <svg viewBox="0 -14 560 164" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={cn('block w-full bg-sky', className)}>
      <Cloud x={300} y={-4} scale={0.38} />
      {/* The ground runs on past the drawing, so it fills a box of any width. */}
      <path d="M-2000 128H-200C140 96 380 96 760 124H2600V156H-2000Z" className="fill-hill-near" />
      <path d="M22 34H262V152M22 34V152" fill="none" className="stroke-trim" strokeWidth="7" />
      <path d="M4 18H280L268 40H16Z" fill="#c8231f" />
      {WAITING.map((who, i) => (
        <g key={who} transform={`translate(${72 + i * 78} 118)`}>
          <Passenger who={who} />
        </g>
      ))}
      <path d={`M${at} 62V152`} className="stroke-trim" strokeWidth="8" />
      <rect x={at - width / 2} y="22" width={width} height="58" rx="8" fill="#12302a" />
      <text x={at} y="61" textAnchor="middle" fontSize="27" fill="#ffc629" className="painted">{sign}</text>
      {festival && (
        <g transform="translate(450 20) scale(0.43)">
          <Elephant />
        </g>
      )}
    </svg>
  );
}
