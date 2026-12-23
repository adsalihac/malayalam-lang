import { Shelter } from '@/components/art/BusStand';
import { Conductor } from '@/components/art/Crew';
import { Luggage } from '@/components/art/Luggage';
import { Palm } from '@/components/art/Scenery';

/** The conductor at a bus stop, holding out the ticket that was just printed. */
export function StopScene({ className }: Readonly<{ className?: string }>) {
  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 -16 580 240" className="block w-full">
        <path d="M0 100C120 40 240 60 330 110C430 50 520 60 580 90V220H0Z" className="fill-hill-far" />
        <path d="M0 150C160 110 380 120 580 144V220H0Z" className="fill-hill-near" />
        <Palm x={520} y={186} scale={0.6} />
        <rect y="184" width="580" height="40" className="fill-road" />
        <path d="M0 206H580" stroke="#fff" strokeWidth="3" strokeDasharray="18 16" opacity=".5" />
        <g transform="translate(34 186) scale(.96)">
          <Shelter />
        </g>
        <g transform="translate(300 186) scale(.4)">
          <Luggage kind="trunk" />
        </g>
        <g transform="translate(398 188) scale(.88)">
          <Conductor />
        </g>
      </svg>
    </div>
  );
}
