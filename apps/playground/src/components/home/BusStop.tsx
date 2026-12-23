import { Passenger } from '@/components/games/DriveBoard';
import { Scenery } from './Scenery';

/** The closing scene: people waiting at a stop. */
export function BusStop() {
  return (
    <div className="relative isolate h-[190px] overflow-hidden sm:h-[280px]" aria-hidden="true">
      <Scenery />
      <svg viewBox="0 0 420 250" className="absolute bottom-6 left-1/2 h-[80%] -translate-x-1/2 sm:bottom-10">
        <path d="M60 96V236M360 96V236" stroke="#12302a" strokeWidth="11" />
        <rect x="66" y="104" width="288" height="100" fill="#fff3cf" />
        <path d="M66 176H354" stroke="#1b7143" strokeWidth="8" />
        <path d="M20 100L62 42H358L400 100Z" fill="#c8231f" />
        <path d="M33 82H387M46 64H374" stroke="#a01a17" strokeWidth="4" />
        <rect x="112" y="16" width="196" height="50" rx="7" fill="#ffc629" stroke="#12302a" strokeWidth="6" />
        <text x="210" y="51" textAnchor="middle" className="painted" fontSize="30" fill="#12302a">മലയാളം</text>
        <path d="M96 206H324M116 206V236M304 206V236" stroke="#8a5c34" strokeWidth="11" strokeLinecap="round" />
        {[[128, 0], [206, 1], [292, 2]].map(([x, look]) => (
          <g key={x} transform={`translate(${x} 200) scale(2.3)`}><Passenger look={look} /></g>
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-9 bg-road sm:h-16" />
    </div>
  );
}
