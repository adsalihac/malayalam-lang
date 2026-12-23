import { memo } from 'react';
import type { SceneName } from '@/lib/games/drive';

export const CELL = 60;
/** Land shown around the edge of the grid, so roads never touch the frame. */
export const MARGIN = 26;
/** The land carries on this far past the map, for frames of another shape. */
export const OUTSIDE = 420;

type Feature = 'paddy' | 'lake' | 'tea' | 'houses' | 'blocks';
type Prop = 'palm' | 'bush' | 'house' | 'rock' | 'building' | 'parasol' | 'flowers' | 'teaPatch';

const SCENES: Record<SceneName, { ground: string; patch: string; tuft: string; features: Feature[]; props: Prop[] }> = {
  village: { ground: '#8fc46c', patch: '#9ccd78', tuft: '#6fa850', features: ['paddy', 'houses'], props: ['palm', 'house', 'palm', 'flowers', 'bush'] },
  beach: { ground: '#f0d9a0', patch: '#f6e3b4', tuft: '#d8b975', features: ['paddy'], props: ['palm', 'parasol', 'palm', 'palm', 'rock'] },
  backwater: { ground: '#86bf6d', patch: '#94ca79', tuft: '#64a04f', features: ['lake', 'paddy'], props: ['palm', 'palm', 'house', 'bush'] },
  town: { ground: '#c9cfa8', patch: '#d4d9b6', tuft: '#a9b184', features: ['blocks', 'houses'], props: ['building', 'palm', 'building', 'bush'] },
  hills: { ground: '#6fae5c', patch: '#7dba68', tuft: '#4f8d43', features: ['tea', 'lake', 'tea'], props: ['teaPatch', 'teaPatch', 'palm', 'teaPatch', 'rock', 'bush'] },
};

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Splits the empty land into the largest blocks it holds, and leftover squares. */
function plan(map: string[], skipLastRow: boolean): { blocks: Box[]; singles: Box[] } {
  const rows = skipLastRow ? map.length - 1 : map.length;
  const free = map.map((row, y) => row.split('').map((cell) => cell === '.' && y < rows));
  const blocks: Box[] = [];
  for (;;) {
    let best: Box | undefined;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < map[0].length; x++) {
        let widest = map[0].length - x;
        for (let h = 1; y + h <= rows; h++) {
          let w = 0;
          while (w < widest && free[y + h - 1][x + w]) w += 1;
          widest = w;
          // Cap the size, so a big gap becomes several different sights.
          const width = Math.min(w, 4);
          if (h >= 2 && h <= 4 && width >= 2 && width * h > (best ? best.w * best.h : 0)) best = { x, y, w: width, h };
        }
      }
    }
    if (!best) break;
    blocks.push(best);
    for (let y = best.y; y < best.y + best.h; y++) for (let x = best.x; x < best.x + best.w; x++) free[y][x] = false;
  }
  const singles: Box[] = [];
  free.forEach((row, y) => row.forEach((isFree, x) => isFree && singles.push({ x, y, w: 1, h: 1 })));
  return { blocks, singles };
}

/**
 * A fixed "random" number from 0 to 1, so a map looks the same every time.
 * Whole-number maths only: Math.sin can differ between the server and browsers.
 */
const chance = (a: number, b: number) => {
  let n = Math.imul(a + 101, 374761393) ^ Math.imul(b + 57, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
};

/** Everything that never moves: land, water, buildings and trees. */
export const Landscape = memo(function Landscape({ map, scene }: Readonly<{ map: string[]; scene: SceneName }>) {
  const { ground, patch, tuft, features, props } = SCENES[scene];
  const width = map[0].length * CELL;
  const height = map.length * CELL;
  const { blocks, singles } = plan(map, scene === 'beach');

  const tufts: React.ReactNode[] = [];
  const spread = { w: width + OUTSIDE * 2, h: height + OUTSIDE * 2 };
  for (let i = 0; i < (spread.w * spread.h) / 5000; i++) {
    const x = Math.round(chance(i, 1) * spread.w) - OUTSIDE;
    const y = Math.round(chance(i, 2) * spread.h) - OUTSIDE;
    tufts.push(<path key={i} d={`M${x} ${y}q-1-5-4-6M${x} ${y}v-8M${x} ${y}q1-5 4-6`} />);
  }

  // Past the margin, scattered trees and homes.
  const beyond: { x: number; y: number }[] = [];
  for (let y = -6; y < map.length + 6; y++) {
    for (let x = -6; x < map[0].length + 6; x++) {
      const outside = x < -1 || y < -1 || x > map[0].length || y > map.length;
      const inSea = scene === 'beach' && y >= map.length - 1;
      if (outside && !inSea && chance(x, y + 50) < 0.55) beyond.push({ x, y });
    }
  }

  return (
    <g>
      <rect x={-OUTSIDE} y={-OUTSIDE} width={spread.w} height={spread.h} fill={ground} />
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse
          key={i}
          cx={chance(i, 5) * spread.w - OUTSIDE}
          cy={chance(i, 6) * spread.h - OUTSIDE}
          rx={50 + chance(i, 7) * 60}
          ry={28 + chance(i, 8) * 30}
          fill={patch}
        />
      ))}
      <g fill="none" stroke={tuft} strokeWidth="1.6" strokeLinecap="round">{tufts}</g>
      {scene === 'beach' && <Sea y={height - CELL + 12} width={width} />}
      {blocks.map((box, i) => (
        <g key={`${box.x},${box.y}`} transform={`translate(${box.x * CELL + 9} ${box.y * CELL + 9})`}>
          <Sight kind={features[i % features.length]} w={box.w * CELL - 18} h={box.h * CELL - 18} seed={i} />
        </g>
      ))}
      {beyond.map(({ x, y }, i) => (
        <g key={`${x},${y}`} transform={`translate(${(x + 0.5) * CELL} ${(y + 0.5) * CELL})`}>
          <Single kind={props[i % props.length]} seed={x * 7 + y + 90} />
        </g>
      ))}
      {singles.map(({ x, y }, i) =>
        chance(x, y) < 0.18 ? null : (
          <g key={`${x},${y}`} transform={`translate(${(x + 0.5) * CELL} ${(y + 0.5) * CELL})`}>
            <Single kind={props[i % props.length]} seed={x * 7 + y} />
          </g>
        )
      )}
    </g>
  );
});

function Sight({ kind, w, h, seed }: Readonly<{ kind: Feature; w: number; h: number; seed: number }>) {
  switch (kind) {
    case 'paddy':
      return <Paddy w={w} h={h} />;
    case 'lake':
      return <Lake w={w} h={h} />;
    case 'tea':
      return <Tea w={w} h={h} />;
    default: {
      const tiles: React.ReactNode[] = [];
      const across = Math.round((w + 18) / CELL);
      const down = Math.round((h + 18) / CELL);
      for (let y = 0; y < down; y++) {
        for (let x = 0; x < across; x++) {
          const n = seed + x * 3 + y * 5;
          const isHome = (x + y) % 2 === 0;
          tiles.push(
            <g key={`${x},${y}`} transform={`translate(${x * CELL + 21} ${y * CELL + 21})`}>
              <Single kind={isHome ? (kind === 'blocks' ? 'building' : 'house') : n % 3 === 0 ? 'flowers' : 'palm'} seed={n} />
            </g>
          );
        }
      }
      return <>{tiles}</>;
    }
  }
}

/** Flooded rice field, split by mud banks, with egrets. */
function Paddy({ w, h }: Readonly<{ w: number; h: number }>) {
  const rows: string[] = [];
  for (let y = 11; y < h - 5; y += 10) rows.push(`M8 ${y}H${w / 2 - 6}M${w / 2 + 6} ${y}H${w - 8}`);
  return (
    <g>
      <rect width={w} height={h} rx="8" fill="#a98a4d" />
      <rect x="4" y="4" width={w / 2 - 6} height={h - 8} rx="5" fill="#7fb7a4" />
      <rect x={w / 2 + 2} y="4" width={w / 2 - 6} height={h - 8} rx="5" fill="#8cc08d" />
      <path d={rows.join('')} fill="none" stroke="#3f8f3c" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 8" />
      <path d={rows.join('')} fill="none" stroke="#a9d95b" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" transform="translate(-1 -2)" />
      {[[w * 0.28, h * 0.6], [w * 0.76, h * 0.34]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse cx="2" cy="6" rx="7" ry="2.5" fill="#1d3b2c" opacity=".25" />
          <path d="M-7 1Q0-6 6-1Q9-5 7-10" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M8-11l6 1" stroke="#f2a51f" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** Backwater with a houseboat and water lilies. */
function Lake({ w, h }: Readonly<{ w: number; h: number }>) {
  return (
    <g>
      <rect x="-3" y="-3" width={w + 6} height={h + 6} rx="26" fill="#d9c58c" />
      <rect width={w} height={h} rx="23" fill="#2f8fa3" />
      <rect x="6" y="8" width={w - 12} height={h - 14} rx="19" fill="#43a6b6" />
      <g className="game-ripple" fill="none" stroke="#c9eef0" strokeWidth="2" strokeLinecap="round" opacity=".75">
        <path d={`M${w * 0.16} ${h * 0.25}q6-4 12 0t12 0`} />
        <path d={`M${w * 0.62} ${h * 0.84}q6-4 12 0t12 0`} />
        <path d={`M${w * 0.7} ${h * 0.2}q5-4 10 0t10 0`} />
      </g>
      <g transform={`translate(${w / 2} ${h / 2}) rotate(-9)`}>
        <g className="game-float">
          <ellipse cx="3" cy="7" rx="39" ry="13" fill="#0c4552" opacity=".35" />
          <path d="M-42 0Q-26-14 0-14T42 0Q26 14 0 14T-42 0Z" fill="#5b3a21" />
          <path d="M-35 0Q-22-10 0-10T35 0Q22 10 0 10T-35 0Z" fill="#8a5c34" />
          <rect x="-23" y="-11" width="42" height="22" rx="9" fill="#d8a85a" />
          <path d="M-15-11v22M-7-11v22M1-11v22M9-11v22" stroke="#a9793a" strokeWidth="2.5" />
          <path d="M-23-2H19" stroke="#f0cd8a" strokeWidth="3" />
        </g>
      </g>
      {[[0.14, 0.72], [0.23, 0.82], [0.86, 0.5]].map(([x, y]) => (
        <g key={x} transform={`translate(${w * x} ${h * y})`}>
          <path d="M0 0L8-3A8.5 7 0 1 1 6-6Z" fill="#2f7d43" />
          <circle cx="-2" r="2.6" fill="#f7b6cc" />
        </g>
      ))}
    </g>
  );
}

/** Rows of clipped tea bushes. */
function Tea({ w, h }: Readonly<{ w: number; h: number }>) {
  const rows: string[] = [];
  for (let y = 9; y < h; y += 17) rows.push(`M8 ${y + 3}Q${w / 2} ${y - 8} ${w - 8} ${y + 3}`);
  const d = rows.join('');
  return (
    <g fill="none" strokeLinecap="round">
      <rect width={w} height={h} rx="12" fill="#8b6b3e" opacity=".45" />
      <path d={d} stroke="#23582f" strokeWidth="13" strokeDasharray="9 14" transform="translate(1 3)" />
      <path d={d} stroke="#3d8a3f" strokeWidth="12" strokeDasharray="9 14" />
      <path d={d} stroke="#7cc255" strokeWidth="5" strokeDasharray="6 17" transform="translate(-1 -3)" />
    </g>
  );
}

function Sea({ y, width }: Readonly<{ y: number; width: number }>) {
  const wave = (offset: number) => {
    let d = `M${-OUTSIDE - 40} ${y + offset}`;
    for (let x = -OUTSIDE - 40; x < width + OUTSIDE + 40; x += 40) d += 'q10-7 20 0t20 0';
    return d;
  };
  const fill = `V${y + OUTSIDE + CELL}H${-OUTSIDE - 40}Z`;
  return (
    <g>
      <path d={wave(-6) + fill} fill="#d9bd7c" />
      <g className="game-tide">
        <path d={wave(0) + fill} fill="#fff" />
        <path d={wave(5) + fill} fill="#4bb3c4" />
        <path d={wave(26) + fill} fill="#2f95ae" />
      </g>
      {[0.22, 0.68].map((at, i) => (
        <g key={at} transform={`translate(${width * at} ${y + 34})`}>
          <g className="game-float">
            <path d="M-30-3Q0 13 30-3Q26 10 0 11T-30-3Z" fill={i ? '#1f5fa8' : '#c8231f'} />
            <path d="M-24-1Q0 9 24-1" fill="none" stroke="#fff3cf" strokeWidth="3" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function Single({ kind, seed }: Readonly<{ kind: Prop; seed: number }>) {
  const size = 0.88 + chance(seed, 3) * 0.22;
  switch (kind) {
    case 'palm':
      return (
        <g transform={`scale(${size}) rotate(${chance(seed, 4) * 60})`}>
          <g transform="translate(5 7)" fill="#17351f" opacity=".22">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0 0Q14-11 28 1Q14 5 0 0Z" transform={`rotate(${a})`} />)}
          </g>
          <g className="game-sway">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M0 0Q14-11 28 1Q14 5 0 0Z" fill={i % 2 ? '#2f7f42' : '#3f9a4c'} />
                <path d="M2 0Q15-4 26 1" fill="none" stroke="#8fd06a" strokeWidth="1.3" />
              </g>
            ))}
            {[[-3, -2], [4, -1], [0, 4]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.4" fill="#a8672c" stroke="#7a4519" strokeWidth=".8" />)}
          </g>
        </g>
      );
    case 'teaPatch':
      return <g transform="translate(-25 -24)"><Tea w={50} h={48} /></g>;
    case 'house': {
      const roof = [['#d9653b', '#c25230', '#a8421f'], ['#c9502f', '#b04226', '#92341c']][seed % 2];
      return (
        <g transform={`scale(${size * 0.96})`}>
          <rect x="-21" y="-13" width="50" height="38" rx="3" fill="#17351f" opacity=".24" />
          <rect x="-22" y="-17" width="44" height="35" rx="2" fill="#f7ead0" />
          <path d="M-25-20H25L13-3H-13Z" fill={roof[0]} />
          <path d="M-25 16H25L13-3H-13Z" fill={roof[2]} />
          <path d="M-25-20V16L-13-3ZM25-20V16L13-3Z" fill={roof[1]} />
          <path d="M-20-14H20M-16-9H16M-17 3H17M-21 9H21" stroke="#fff" strokeWidth="1" opacity=".22" />
          <path d="M-13-3H13" stroke="#f3a583" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="-7" y="16" width="14" height="6" rx="1" fill="#efd9a8" />
          <circle className="game-night" cy="20" r="13" fill="#ffd978" opacity=".55" />
        </g>
      );
    }
    case 'building': {
      const wall = ['#e9e2cf', '#d6e2e0', '#efd2b4'][seed % 3];
      return (
        <g transform={`scale(${size * 0.96})`}>
          <rect x="-18" y="-15" width="48" height="44" rx="3" fill="#1c2f2a" opacity=".25" />
          <rect x="-24" y="-23" width="47" height="45" rx="3" fill="#a59c86" />
          <rect x="-20" y="-19" width="39" height="37" rx="1.5" fill={wall} />
          {/* Rooftop water tank and solar panels */}
          <circle cx="10" cy="-9" r="7" fill="#1f2b29" />
          <circle cx="10" cy="-9" r="3" fill="#4a5a57" />
          <rect x="-16" y="1" width="20" height="13" rx="1" fill="#23507d" />
          <path d="M-9.3 1v13M-2.7 1v13M-16 7.5H4" stroke="#8fb6d9" strokeWidth="1" />
          <path d="M-16-15H-2M-16-10H-6" stroke="#fff" strokeWidth="2" opacity=".6" />
          <rect className="game-night" x="-20" y="18" width="39" height="4" fill="#ffd978" />
        </g>
      );
    }
    case 'parasol':
      return (
        <g>
          <ellipse cx="6" cy="8" rx="19" ry="17" fill="#7a5a20" opacity=".22" />
          <rect x="6" y="-4" width="26" height="12" rx="3" fill="#fff" stroke="#1f5fa8" strokeWidth="2" transform="rotate(24)" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
            <path key={a} d="M0 0L17-7A18.4 18.4 0 0 1 17 7Z" fill={i % 2 ? '#fff' : '#e2432e'} transform={`rotate(${a})`} />
          ))}
          <circle r="2.5" fill="#ffc629" />
        </g>
      );
    case 'rock':
      return (
        <g transform={`scale(${size})`}>
          <ellipse cx="3" cy="9" rx="18" ry="7" fill="#1c2f2a" opacity=".22" />
          <path d="M-16 8L-11-7L2-11L13-4L17 8Z" fill="#9aa39c" />
          <path d="M-11-7L2-11L13-4L3-1Z" fill="#c3cac2" />
          <path d="M3-1L13-4L17 8H5Z" fill="#7d8881" />
        </g>
      );
    case 'bush':
      return (
        <g transform={`scale(${size})`}>
          <ellipse cx="3" cy="9" rx="20" ry="9" fill="#17351f" opacity=".22" />
          <circle cx="-9" cy="2" r="11" fill="#2f7f42" />
          <circle cx="9" cy="3" r="10" fill="#357f3f" />
          <circle cy="-5" r="12" fill="#49a04c" />
          <circle cx="-3" cy="-9" r="5" fill="#7cc255" opacity=".7" />
          {[[-10, 1], [7, 4], [3, -8]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill="#e2432e" />)}
        </g>
      );
    default:
      return (
        <g>
          {[[-12, -6, '#fff'], [3, -12, '#ffc629'], [13, 2, '#fff'], [-4, 8, '#f58bb0'], [-15, 11, '#ffc629'], [9, 14, '#f58bb0']].map(([x, y, fill]) => (
            <g key={`${x}`} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => <circle key={a} cy="-3" r="2.3" fill={fill as string} transform={`rotate(${a})`} />)}
              <circle r="1.6" fill="#d9762b" />
            </g>
          ))}
        </g>
      );
  }
}
