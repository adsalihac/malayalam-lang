import { BusFromAbove, Celebration } from './DriveBoard';
import { Single } from './Landscape';

const WIDTH = 600;
const FIRST = 40;
const LAST = WIDTH - 40;

/** Progress through a round, as a bus passing its stops. */
export function RouteStrip({
  total,
  at,
  missed = [],
  celebrate = false,
  label,
}: Readonly<{ total: number; at: number; missed?: number[]; celebrate?: boolean; label: string }>) {
  const place = (n: number) => FIRST + ((LAST - FIRST) * n) / total;
  const stops = Array.from({ length: total }, (_, i) => i);

  return (
    <svg viewBox={`0 0 ${WIDTH} 120`} role="img" aria-label={label} className="block w-full rounded-lg border">
      <rect width={WIDTH} height="120" fill="#8fc46c" />
      <path d={`M0 0H${WIDTH}V12Q440 28 300 14T0 16Z`} fill="#9ccd78" />
      {[24, 104, 186, 262, 356, 442, 512, 580].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 106 : 14}) scale(.8)`}>
          <Single kind={i % 3 === 1 ? 'house' : i % 3 === 2 ? 'bush' : 'palm'} seed={i + 2} />
        </g>
      ))}
      <path d={`M-10 60H${WIDTH + 10}`} stroke="#c9a568" strokeWidth="67" />
      <path d={`M-10 60H${WIDTH + 10}`} stroke="#f4ecd6" strokeWidth="62" />
      <path d={`M-10 60H${WIDTH + 10}`} stroke="#3f4f4d" strokeWidth="58" />
      <path d={`M0 63H${WIDTH}`} stroke="#ffc629" strokeWidth="2.5" strokeDasharray="14 14" />
      {stops.map((i) => {
        const passed = i < at;
        const wrong = missed.indexOf(i) !== -1;
        return (
          <g key={i} transform={`translate(${place(i + 1)} 44)`}>
            <circle r="13" fill={passed ? (wrong ? '#c8231f' : '#1b7143') : '#fff'} stroke="#ffc629" strokeWidth="3" />
            {passed ? (
              <path d={wrong ? 'M-4-4L4 4M4-4L-4 4' : 'M-5 0L-1 4L5-4'} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#12302a">{i + 1}</text>
            )}
          </g>
        );
      })}
      <rect className="game-night" width={WIDTH} height="120" fill="#0a1b38" opacity=".42" />
      {/* Drives along the near lane, so the stops stay readable */}
      <g style={{ transform: `translate(${place(at)}px, 74px)`, transition: 'transform .7s cubic-bezier(.4,0,.3,1)' }}>
        <ellipse cx="3" cy="14" rx="28" ry="7" fill="#0b1a17" opacity=".3" />
        <BusFromAbove moving={false} />
      </g>
      {celebrate && <Celebration x={place(at)} y={60} />}
    </svg>
  );
}
