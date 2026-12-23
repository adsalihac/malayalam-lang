import { Lock } from 'lucide-react';
import type { StickerId } from '@/lib/pass';
import { cn } from '@/lib/utils';
import { Kili } from './Crew';

const STAR = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z';
const Star = ({ at }: { at: string }) => (
  <path d={STAR} transform={at} fill="#ffc629" stroke="#10231e" strokeWidth="1.4" strokeLinejoin="round" />
);
const label = { textAnchor: 'middle', className: 'painted' } as const;

/** Each sticker's picture, drawn 100 by 100, and the colour it sits on. */
const ART: Record<StickerId, { ground: string; seal?: boolean; turn: number; picture: React.ReactNode }> = {
  ticket: {
    ground: '#cf2620', turn: -8,
    picture: (
      <g transform="rotate(-10 50 50)">
        <path d="M14 30h72v13a7 7 0 0 0 0 14v13H14V57a7 7 0 0 0 0-14z" fill="#f9c3d4" />
        <path d="M64 33v34" stroke="#10231e" strokeWidth="2.5" strokeDasharray="4 4" />
        <text x="40" y="61" fontSize="32" fill="#10231e" {...label}>1</text>
        <circle cx="75" cy="50" r="5" fill="#cf2620" />
      </g>
    ),
  },
  loop: {
    ground: '#b9e3ae', seal: true, turn: 6,
    picture: (
      <>
        <circle cx="50" cy="52" r="27" fill="none" stroke="#233e39" strokeWidth="18" />
        <circle cx="50" cy="52" r="27" fill="none" stroke="#ffc629" strokeWidth="2.5" strokeDasharray="7 7" />
        <g transform="translate(50 25)">
          <rect x="-17" y="-11" width="34" height="19" rx="5" fill="#cf2620" />
          <rect x="-17" y="1" width="34" height="5" fill="#ffc629" />
          <rect x="-13" y="-8" width="9" height="7" fill="#fff" />
          <rect x="-2" y="-8" width="9" height="7" fill="#fff" />
          <circle cx="-9" cy="9" r="4.5" fill="#10231e" />
          <circle cx="9" cy="9" r="4.5" fill="#10231e" />
        </g>
      </>
    ),
  },
  'no-hint': {
    ground: '#ffc629', turn: -4,
    picture: <g transform="translate(12 6) scale(.42)"><Kili /></g>,
  },
  fares: {
    ground: '#2b6f8f', seal: true, turn: 9,
    picture: (
      <>
        <circle cx="34" cy="28" r="13" fill="#ffc629" stroke="#10231e" strokeWidth="2.5" />
        <text x="34" y="35" fontSize="18" fill="#10231e" {...label}>₹</text>
        <circle cx="64" cy="22" r="13" fill="#ffc629" stroke="#10231e" strokeWidth="2.5" />
        <text x="64" y="29" fontSize="18" fill="#10231e" {...label}>₹</text>
        <path d="M22 50h56l-6 38H28z" fill="#8a5230" />
        <path d="M20 48q30-16 60 0v14H20z" fill="#6b3a1c" />
        <circle cx="50" cy="63" r="5.5" fill="#ffc629" />
      </>
    ),
  },
  stars: {
    ground: '#10231e', seal: true, turn: -10,
    picture: (
      <>
        <Star at="translate(4 34) scale(1.35)" />
        <Star at="translate(31 6) scale(1.6)" />
        <Star at="translate(64 34) scale(1.35)" />
        <rect x="12" y="78" width="76" height="9" rx="4.5" fill="#ffc629" />
      </>
    ),
  },
  quick: {
    ground: '#ffc629', turn: 5,
    picture: (
      <>
        <rect x="43" y="6" width="14" height="12" rx="3" fill="#10231e" />
        <circle cx="50" cy="56" r="35" fill="#10231e" />
        <circle cx="50" cy="56" r="27" fill="#fff" />
        <path d="M50 56V36" stroke="#10231e" strokeWidth="5" strokeLinecap="round" />
        <path d="M50 56l15 9" stroke="#cf2620" strokeWidth="5" strokeLinecap="round" />
        <circle cx="50" cy="56" r="4.5" fill="#10231e" />
      </>
    ),
  },
  stops: {
    ground: '#b5def0', seal: true, turn: -6,
    picture: (
      <>
        <rect x="46" y="44" width="8" height="50" fill="#12302a" />
        <circle cx="50" cy="38" r="30" fill="#cf2620" stroke="#fff" strokeWidth="5" />
        <text x="50" y="50" fontSize="32" fill="#fff" {...label}>14</text>
      </>
    ),
  },
  own: {
    ground: '#f9c3d4', turn: 4,
    picture: (
      <>
        <rect x="10" y="20" width="80" height="60" rx="7" fill="#0f2924" />
        <rect x="19" y="31" width="28" height="7" rx="3.5" fill="#ffcf45" />
        <rect x="51" y="31" width="20" height="7" rx="3.5" fill="#eaf3ee" />
        <rect x="28" y="45" width="38" height="7" rx="3.5" fill="#8fdfae" />
        <rect x="28" y="59" width="22" height="7" rx="3.5" fill="#eaf3ee" />
        <rect x="54" y="59" width="16" height="7" rx="3.5" fill="#f0a9a0" />
      </>
    ),
  },
  week: {
    ground: '#cf2620', seal: true, turn: 7,
    picture: (
      <>
        <rect x="14" y="20" width="72" height="66" rx="7" fill="#fff" />
        <path d="M14 27a7 7 0 0 1 7-7h58a7 7 0 0 1 7 7v13H14z" fill="#10231e" />
        <rect x="28" y="12" width="7" height="16" rx="3.5" fill="#ffc629" />
        <rect x="65" y="12" width="7" height="16" rx="3.5" fill="#ffc629" />
        <text x="50" y="76" fontSize="36" fill="#cf2620" {...label}>7</text>
      </>
    ),
  },
  roads: {
    ground: '#86bf6d', turn: -5,
    picture: (
      <>
        <path d="M34 92L44 14h12l10 78z" fill="#233e39" />
        <path d="M50 22v12M50 44v12M50 66v14" stroke="#ffc629" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M70 40V12" stroke="#10231e" strokeWidth="4" strokeLinecap="round" />
        <path d="M70 12h22l-6 8 6 8H70z" fill="#cf2620" />
      </>
    ),
  },
  puzzles: {
    ground: '#b5def0', turn: 8,
    picture: (
      <>
        <rect x="12" y="16" width="62" height="18" rx="4" fill="#fff" />
        <rect x="26" y="41" width="62" height="18" rx="4" fill="#ffe07a" />
        <rect x="12" y="66" width="62" height="18" rx="4" fill="#fff" />
        <path d="M19 25h30M33 50h36M19 75h24" stroke="#10231e" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  paint: {
    ground: '#ffe07a', seal: true, turn: -7,
    picture: (
      <>
        <path d="M24 44h52v34a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" fill="#e9ecea" />
        <path d="M20 38h60v10H20z" fill="#10231e" />
        <path d="M30 48h40v6c0 6-6 4-6 12a4 4 0 0 1-8 0c0-6-4-6-4-10s-6 0-6 6a4 4 0 0 1-8 0c0-4-8-2-8-8z" fill="#1f6fa8" />
        <path d="M32 38q18-30 36 0" fill="none" stroke="#10231e" strokeWidth="4" />
      </>
    ),
  },
};

/** A seal with a toothed edge, as a clip path. */
const SEAL = `polygon(${Array.from({ length: 28 }, (_, i) => {
  const r = i % 2 === 0 ? 50 : 42;
  return `${(50 + r * Math.cos((i * Math.PI) / 14)).toFixed(1)}% ${(50 + r * Math.sin((i * Math.PI) / 14)).toFixed(1)}%`;
}).join(',')})`;

/** A die-cut sticker with a white edge. One not earned yet is greyed, with a lock. */
export function StickerDisc({ id, earned = true, className }: Readonly<{ id: StickerId; earned?: boolean; className?: string }>) {
  const { ground, seal, turn, picture } = ART[id];
  const shape = seal ? { clipPath: SEAL } : { borderRadius: '50%' };
  return (
    <span aria-hidden="true" className={cn('relative block aspect-square', className)}>
      <span
        className={cn('flex h-full w-full items-center justify-center bg-white', !earned && 'opacity-40 grayscale')}
        style={{ ...shape, transform: `rotate(${turn}deg)` }}
      >
        <span className="flex h-[88%] w-[88%] items-center justify-center" style={{ ...shape, background: ground }}>
          <svg viewBox="0 0 100 100" className="h-[74%] w-[74%]">{picture}</svg>
        </span>
      </span>
      {!earned && (
        <span className="absolute -bottom-1 -right-1 flex h-[32%] w-[32%] items-center justify-center rounded-full bg-paint text-white">
          <Lock className="h-1/2 w-1/2" strokeWidth={2.6} />
        </span>
      )}
    </span>
  );
}
