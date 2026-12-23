import { find, type DriveStep, type SceneName } from '@/lib/games/drive';
import { CELL, Landscape, MARGIN, OUTSIDE } from './Landscape';

const middle = (n: number) => (n + 0.5) * CELL;
const SIDES = [[0, -1], [1, 0], [-1, 0], [0, 1]];
const UMBRELLAS = [['#c8231f', '#e8524a'], ['#1f5fa8', '#4c8bd0'], ['#8a3d8f', '#b468b8'], ['#1b7143', '#3f9a68']];
const SKIN = ['#8d5a3a', '#6b3f22', '#a87048'];
const CONFETTI = ['#c8231f', '#ffc629', '#fff', '#1b7143', '#f58bb0'];

/** The map seen from above, with the bus where `step` puts it. */
export function DriveBoard({
  map,
  scene,
  step,
  stepMs = 300,
  moving = false,
  arrived = false,
  className,
}: Readonly<{
  map: string[];
  scene: SceneName;
  step: DriveStep;
  stepMs?: number;
  moving?: boolean;
  arrived?: boolean;
  className?: string;
}>) {
  const width = map[0].length * CELL;
  const height = map.length * CELL;
  const isRoad = (x: number, y: number) => ((map[y] ?? '')[x] ?? '.') !== '.';
  const start = find(map, 'S')[0];
  const stop = find(map, 'E')[0];

  let road = '';
  let lane = '';
  let joints = '';
  map.forEach((row, y) =>
    row.split('').forEach((_, x) => {
      if (!isRoad(x, y)) return;
      const [cx, cy] = [middle(x), middle(y)];
      road += `M${cx} ${cy}h0`;
      // A dash where two squares meet, and a faint joint, so squares can be counted.
      if (isRoad(x + 1, y)) {
        road += `h${CELL}`;
        lane += `M${cx + 20} ${cy}h20`;
        joints += `M${cx + 30} ${cy - 19}v38`;
      }
      if (isRoad(x, y + 1)) {
        road += `M${cx} ${cy}v${CELL}`;
        lane += `M${cx} ${cy + 20}v20`;
        joints += `M${cx - 19} ${cy + 30}h38`;
      }
    })
  );

  const facing = ((step.turn % 4) + 4) % 4;
  const nudge = step.crashed ? 24 : 0;
  const busX = middle(step.x) + [1, 0, -1, 0][facing] * nudge;
  const busY = middle(step.y) + [0, 1, 0, -1][facing] * nudge;
  const drive = (dx = 0, dy = 0) => ({
    transform: `translate(${busX + dx}px, ${busY + dy}px) rotate(${step.turn * 90}deg)`,
    transition: `transform ${stepMs}ms linear`,
  });

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${width + MARGIN * 2} ${height + MARGIN * 2}`}
      className={className}
      role="img"
      aria-label={`Map. The bus is at column ${step.x + 1}, row ${step.y + 1}. The last stop is at column ${stop.x + 1}, row ${stop.y + 1}.`}
    >
      <Landscape map={map} scene={scene} />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={road} stroke="#17351f" strokeWidth="50" opacity=".16" transform="translate(2 4)" />
        <path d={road} stroke="#c9a568" strokeWidth="51" />
        <path d={road} stroke="#f4ecd6" strokeWidth="45" />
        <path d={road} stroke="#3a4a48" strokeWidth="40" />
        <path d={road} stroke="#455654" strokeWidth="30" />
        <path d={joints} stroke="#fff" strokeWidth="1.5" opacity=".13" strokeLinecap="butt" />
        <path d={lane} stroke="#ffc629" strokeWidth="3" />
      </g>

      {/* Depot marking under the bus, and the yellow bay at the last stop */}
      <rect x={middle(start.x) - 17} y={middle(start.y) - 17} width="34" height="34" rx="6" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="6 5" opacity=".6" />
      <g transform={`translate(${middle(stop.x)} ${middle(stop.y)})`}>
        <circle className="game-pulse" r="20" fill="none" stroke="#ffc629" strokeWidth="3" />
        <rect x="-18" y="-18" width="36" height="36" rx="7" fill="#ffc629" />
        <path d="M-15-3L-3-15M-15 9L9-15M-9 15L15-9M3 15L15 3" stroke="#c8231f" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      </g>

      <rect className="game-night" x={-OUTSIDE} y={-OUTSIDE} width={width + OUTSIDE * 2} height={height + OUTSIDE * 2} fill="#0a1b38" opacity=".42" />

      {find(map, 'P').map(({ x, y }, i) => {
        // Wait on the verge if there is one, clear of the bus.
        const [sx, sy] = SIDES.find(([dx, dy]) => !isRoad(x + dx, y + dy)) ?? [0, 0];
        const aboard = step.riders.indexOf(`${x},${y}`) !== -1;
        return (
          <g
            key={`${x},${y}`}
            style={{
              transform: aboard
                ? `translate(${middle(x)}px, ${middle(y)}px) scale(0.2)`
                : `translate(${middle(x) + sx * 21}px, ${middle(y) + sy * 21}px)`,
              opacity: aboard ? 0 : 1,
              transition: `transform ${stepMs}ms ease-in, opacity ${stepMs}ms ease-in`,
            }}
          >
            <Passenger look={i} />
          </g>
        );
      })}

      <g style={drive(4, 6)}>
        <rect x="-27" y="-15" width="55" height="30" rx="6" fill="#0b1a17" opacity=".3" />
      </g>
      <g style={drive()}>
        <g className={step.crashed ? 'game-shake' : undefined}>
          <BusFromAbove moving={moving} />
        </g>
      </g>

      {/* Sign post over the last stop; it steps aside once the bus is in */}
      <g transform={`translate(${middle(stop.x)} ${middle(stop.y) - (arrived ? 30 : 8)})`} style={{ transition: 'transform .3s' }}>
        <g className="game-bob">
          <path d="M0 6L-7-6H7Z" fill="#c8231f" />
          <circle cy="-17" r="16" fill="#fff" />
          <circle cy="-17" r="13.5" fill="#c8231f" />
          <path d="M-7-23H4q4 0 4 4v7H-8v-10q0-1 1-1Z" fill="#fff" />
          <path d="M-5.5-20.5h3.5v3.5h-3.5ZM0-20.5h3q2 0 2.5 3.5H0Z" fill="#c8231f" />
          <circle cx="-4" cy="-11.5" r="2.2" fill="#ffc629" />
          <circle cx="4" cy="-11.5" r="2.2" fill="#ffc629" />
        </g>
      </g>

      {step.crashed && <Crash x={busX + [1, 0, -1, 0][facing] * 30} y={busY + [0, 1, 0, -1][facing] * 30} />}
      {arrived && <Celebration x={middle(stop.x)} y={middle(stop.y)} />}
    </svg>
  );
}

export function BusFromAbove({ moving }: Readonly<{ moving: boolean }>) {
  return (
    <>
      <path className="game-night" d="M26-10L92-30V30L26 10Z" fill="#ffe9a8" opacity=".32" />
      {moving && (
        <g fill="#e8e4d6">
          <circle className="game-puff" cx="-31" cy="6" r="4" />
          <circle className="game-puff" style={{ animationDelay: '.22s' }} cx="-31" cy="8" r="3" />
        </g>
      )}
      {/* Wheels and mirrors stick out past the body */}
      <path d="M-20-15.5h10M-20 15.5h10M11-15.5h10M11 15.5h10" stroke="#0b1a17" strokeWidth="4" strokeLinecap="round" />
      <path d="M20-14l3-5M20 14l3 5" stroke="#12302a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M-24-15H20Q29-15 29-6V6Q29 15 20 15H-24Q-28 15-28 11V-11Q-28-15-24-15Z" fill="#a81b18" />
      <path d="M-24-14H19Q27-14 27-6V6Q27 14 19 14H-24Q-27 14-27 11V-11Q-27-14-24-14Z" fill="#d42a25" />
      <path d="M-27-10.5H17M-27 10.5H17" stroke="#ffc629" strokeWidth="3" />
      <path d="M17-11.5Q24-10 24-5V5Q24 10 17 11.5Q19 0 17-11.5Z" fill="#12302a" />
      <path d="M19.5-8Q22-7 22-3" fill="none" stroke="#9fd0d6" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-25-7V7" stroke="#12302a" strokeWidth="2.5" strokeLinecap="round" />
      {/* Roof rack and what's tied to it */}
      <rect x="-21" y="-7.5" width="33" height="15" rx="2" fill="#b3211d" stroke="#f0d9a0" strokeWidth="1.5" />
      <rect x="-18" y="-5" width="10" height="8" rx="1.5" fill="#d9a03c" />
      <path d="M-13-5v8" stroke="#8a5c1c" strokeWidth="1.5" />
      <rect x="-6" y="-4" width="8" height="9" rx="1.5" fill="#1b7143" />
      <ellipse cx="7" cy="0" rx="3.5" ry="5" fill="#8db04a" />
      <circle cx="26.5" cy="-9" r="2.2" fill="#fff3cf" />
      <circle cx="26.5" cy="9" r="2.2" fill="#fff3cf" />
    </>
  );
}

export function Passenger({ look }: Readonly<{ look: number }>) {
  const [dark, light] = UMBRELLAS[look % UMBRELLAS.length];
  return (
    <g transform="translate(0 6)">
      <ellipse cx="3" cy="13" rx="13" ry="4.5" fill="#0b1a17" opacity=".28" />
      <g className="game-wave" style={{ animationDelay: `${look * -0.4}s` }}>
        <path d="M-3 9v4M3 9v4" stroke={SKIN[look % SKIN.length]} strokeWidth="3" strokeLinecap="round" />
        <path d="M-6-3Q0-7 6-3L7 9Q0 12-7 9Z" fill="#fff" />
        <path d="M-6-3Q0-7 6-3L6.5 3H-6.5Z" fill={light} />
        <path d="M5-2L9-9" stroke={SKIN[look % SKIN.length]} strokeWidth="3" strokeLinecap="round" />
        <circle cy="-9" r="5" fill={SKIN[look % SKIN.length]} />
        <path d="M-5-10Q-5-15 0-15T5-10Q0-12.5-5-10Z" fill="#1d1512" />
        <path d="M9-5V-22" stroke="#5b3a21" strokeWidth="1.5" />
        <path d="M-9-17Q-7-31 6-31T21-17Q17-20 13-17Q9-20 6-17Q2-20-2-17Q-5-20-9-17Z" fill={dark} />
        <path d="M-2-17Q-1-29 6-31Q13-29 13-17Q9-20 6-17Q2-20-2-17Z" fill={light} />
      </g>
    </g>
  );
}

function Crash({ x, y }: Readonly<{ x: number; y: number }>) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="game-burst">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx="15" r={a % 120 ? 9 : 12} fill="#efe3c4" stroke="#c9a568" strokeWidth="2" transform={`rotate(${a})`} />
        ))}
        <path d="M0-19L5-7L17-10L9 0L17 10L5 7L0 19L-5 7L-17 10L-9 0L-17-10L-5-7Z" fill="#ffc629" stroke="#c8231f" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M0-8V2M0 7h0" stroke="#c8231f" strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function Celebration({ x, y }: Readonly<{ x: number; y: number }>) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 26 }, (_, i) => {
        const angle = (i / 26) * Math.PI * 2;
        const reach = 50 + ((i * 37) % 60);
        return (
          <rect
            key={i}
            className="game-confetti"
            x="-3"
            y="-5"
            width="6"
            height="10"
            rx="1.5"
            fill={CONFETTI[i % CONFETTI.length]}
            style={{
              '--fly': `translate(${(Math.cos(angle) * reach).toFixed(1)}px, ${(Math.sin(angle) * reach).toFixed(1)}px) rotate(${i * 80}deg)`,
              animationDelay: `${(i % 5) * 0.05}s`,
            } as React.CSSProperties}
          />
        );
      })}
    </g>
  );
}
