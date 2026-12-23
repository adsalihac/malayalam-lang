import { Driver, Kili } from '@/components/art/Crew';
import { LineBus } from '@/components/art/LineBus';
import { Cloud, Palm } from '@/components/art/Scenery';
import { cn } from '@/lib/utils';

/** A bus stopped at the roadside with smoke rising, or on its way again once it is mended. */
export function BreakdownScene({ mended, clue, className }: Readonly<{ mended: boolean; clue: string; className?: string }>) {
  return (
    <div className={cn('day relative overflow-hidden bg-sky text-paint', className)}>
      <svg viewBox="0 0 720 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <circle cx="92" cy="70" r="34" className="fill-sun" />
        <Cloud x={50} y={36} scale={0.5} />
        <Cloud x={330} y={20} scale={0.42} />
        {/* The land and the road run on past the drawing, so they fill a box of any width. */}
        <rect x="-2000" y="204" width="4720" height="200" className="fill-hill-far" />
        <rect x="-2000" y="256" width="4720" height="150" className="fill-hill-near" />
        <path d="M0 210C110 150 230 160 340 206C460 150 580 156 720 200V400H0Z" className="fill-hill-far" />
        <path d="M0 262C150 226 310 234 450 262C560 236 650 236 720 254V400H0Z" className="fill-hill-near" />
        <Palm x={96} y={320} scale={0.62} />
        <rect x="-2000" y="318" width="4720" height="82" className="fill-road" />
        <path d="M-2000 366H2720" stroke="#ffc629" strokeWidth="4" strokeDasharray="16 14" opacity=".7" />
        {!mended && (
          <g className="breakdown-smoke" fill="#54645e">
            <circle cx="520" cy="238" r="16" opacity=".9" />
            <circle cx="534" cy="204" r="24" opacity=".72" />
            <circle cx="518" cy="158" r="32" opacity=".5" />
            <circle cx="542" cy="104" r="40" opacity=".3" />
          </g>
        )}
        <g transform={mended ? undefined : 'rotate(-1.5 340 360)'} className={mended ? 'bus-idle' : undefined}>
          <LineBus x={150} y={236} width={390} height={124} kili={false} />
        </g>
        {!mended && (
          <>
            {/* Warning triangle and cone behind the bus, toolbox in front */}
            <path d="M82 300L122 370H42Z" fill="#cf2620" stroke="#10231e" strokeWidth="4" strokeLinejoin="round" />
            <path d="M82 320L105 362H59Z" fill="#fff" />
            <rect x="79" y="332" width="6" height="16" rx="2" fill="#10231e" />
            <circle cx="82" cy="355" r="4" fill="#10231e" />
            <path d="M138 326L154 370H122Z" fill="#f08a24" stroke="#10231e" strokeWidth="3" strokeLinejoin="round" />
            <path d="M131 346H145L149 357H127Z" fill="#fff" />
            <rect x="116" y="368" width="44" height="8" rx="3" fill="#10231e" />
            <path d="M590 338V326a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v12" fill="none" stroke="#10231e" strokeWidth="6" />
            <rect x="560" y="336" width="96" height="46" rx="6" fill="#1f6fa8" stroke="#10231e" strokeWidth="4" />
            <path d="M560 354H656" stroke="#10231e" strokeWidth="4" />
            <rect x="599" y="347" width="18" height="14" rx="3" fill="#ffc629" stroke="#10231e" strokeWidth="3" />
          </>
        )}
        <g transform="translate(640 300) scale(1.25)">
          <Driver />
        </g>
        <g transform="translate(238 172) scale(0.36)">
          <Kili />
        </g>
      </svg>
      <p className={cn('absolute left-[5%] top-[18%] max-w-[62%] px-3 py-2 text-[17px] font-bold ring-[3px] ring-paint sm:left-[22%] sm:top-[14%] sm:text-lg', mended ? 'bg-good text-good-ink' : 'bg-sun')}>
        {mended ? 'Engine running. Thank you!' : clue}
      </p>
      <p lang="ml" className="painted absolute right-[4%] top-[34%] bg-white px-3 py-1.5 text-xl ring-[3px] ring-paint sm:text-2xl">{mended ? 'പോകാം!' : 'അയ്യോ!'}</p>
    </div>
  );
}
