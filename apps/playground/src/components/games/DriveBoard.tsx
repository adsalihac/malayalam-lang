import { find, type DriveStep } from '@/lib/games/drive';

const CELL = 60;
const middle = (n: number) => n * CELL + CELL / 2;
const SHIRTS = ['#c8231f', '#1f5fa8', '#8a3d8f', '#d9762b'];

/** The map seen from above, with the bus where `step` puts it. */
export function DriveBoard({
  map,
  step,
  stepMs = 300,
  className,
}: Readonly<{ map: string[]; step: DriveStep; stepMs?: number; className?: string }>) {
  const columns = map[0].length;
  const isRoad = (x: number, y: number) => ((map[y] ?? '')[x] ?? '.') !== '.';
  const stop = find(map, 'E')[0];

  let road = '';
  const trees: { x: number; y: number }[] = [];
  map.forEach((row, y) =>
    row.split('').forEach((_, x) => {
      if (!isRoad(x, y)) {
        // Scattered, but the same every time the map is drawn.
        if ((x * 7 + y * 5) % 4 === 0) trees.push({ x, y });
        return;
      }
      road += `M${middle(x)} ${middle(y)}h0`;
      if (isRoad(x + 1, y)) road += `h${CELL}`;
      if (isRoad(x, y + 1)) road += `M${middle(x)} ${middle(y)}v${CELL}`;
    })
  );

  const facing = ((step.turn % 4) + 4) % 4;
  const nudge = step.crashed ? 22 : 0;
  const busX = middle(step.x) + [1, 0, -1, 0][facing] * nudge;
  const busY = middle(step.y) + [0, 1, 0, -1][facing] * nudge;

  return (
    <svg
      viewBox={`0 0 ${columns * CELL} ${map.length * CELL}`}
      className={className}
      role="img"
      aria-label={`Map. The bus is at column ${step.x + 1}, row ${step.y + 1}. The last stop is at column ${stop.x + 1}, row ${stop.y + 1}.`}
    >
      <rect width="100%" height="100%" fill="#a9cf8f" />
      {trees.map(({ x, y }) => (
        <g key={`${x},${y}`} transform={`translate(${middle(x)} ${middle(y)})`}>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <path key={angle} d="M0 0Q12-9 23 0Q12 5 0 0Z" fill="#3f8a4f" transform={`rotate(${angle + x * 13})`} />
          ))}
          <circle r="3.5" fill="#6b4a25" />
        </g>
      ))}
      <path d={road} fill="none" stroke="#f3ead0" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
      <path d={road} fill="none" stroke="#2a423c" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" />
      <path d={road} fill="none" stroke="#ffc629" strokeWidth="2" strokeDasharray="8 12" strokeDashoffset="-6" opacity=".75" />

      <g transform={`translate(${middle(stop.x)} ${middle(stop.y)})`}>
        <circle r="19" fill="#ffc629" />
        <circle r="19" fill="none" stroke="#c8231f" strokeWidth="5" />
        <path d="M-6 9V-10M-6-9H8L4-4.5L8 0H-6" fill="#c8231f" stroke="#c8231f" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </g>

      {find(map, 'P').map(({ x, y }, i) => (
        <g
          key={`${x},${y}`}
          transform={`translate(${middle(x)} ${middle(y)})`}
          opacity={step.riders.indexOf(`${x},${y}`) === -1 ? 1 : 0}
          style={{ transition: `opacity ${stepMs}ms` }}
        >
          <circle r="16" fill="#fff" />
          <path d="M-10 11Q-10 0 0 0T10 11Q0 17-10 11Z" fill={SHIRTS[i % SHIRTS.length]} />
          <circle cy="-5" r="5.5" fill="#6b3f22" />
        </g>
      ))}

      <g
        style={{
          transform: `translate(${busX}px, ${busY}px) rotate(${step.turn * 90}deg)`,
          transition: `transform ${stepMs}ms linear`,
        }}
      >
        <rect x="-25" y="-14" width="50" height="28" rx="6" fill="#c8231f" stroke="#fff" strokeWidth="2" />
        <rect x="-20" y="-9" width="29" height="18" rx="3" fill="#ffc629" />
        <path d="M-13-9v18M-5.5-9v18M2-9v18" stroke="#12302a" strokeWidth="2" />
        <path d="M14-10h4q4 0 4 4v12q0 4-4 4h-4Z" fill="#12302a" />
        <path d="M24-10v5M24 5v5" stroke="#fff3cf" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
