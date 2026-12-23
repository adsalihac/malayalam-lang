import { DoorConductor, Driver, Kili, Passenger, PASSENGERS } from './Crew';
import { cn } from '@/lib/utils';

const WINDOW_STEP = 164;
const DOOR = 26 + PASSENGERS.length * WINDOW_STEP;
const WIDTH = DOOR + 158;
const REAR_WHEEL = 150;
const FRONT_WHEEL = DOOR - 62;
/** Painted words shrink to stay between the wheels. */
const SIGN_ROOM = 560;

/** The bus from the side, with everyone on board. Drawn 1026 by 312. */
export function LineBus({
  sign = 'മലയാളം',
  kili = false,
  className,
  ...place
}: Readonly<{ sign?: string; kili?: boolean; className?: string } & Pick<React.SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height' | 'style'>>) {
  const signSize = Math.min(43, SIGN_ROOM / Math.max(1, sign.length));

  return (
    <svg viewBox={`-2 -6 ${WIDTH + 22} 312`} aria-hidden="true" className={cn('overflow-visible', className)} {...place}>
      <g className="bus-body">
        <RoofLuggage />
        {kili && (
          <g transform="translate(610 -72) scale(.55)">
            <Kili />
          </g>
        )}
        {/* Underside, so nothing behind shows below the body */}
        <path d={`M12 256H${WIDTH - 12}L${WIDTH - 34} 284H34Z`} fill="#0b1a17" />
        <path
          d={`M22 40H${WIDTH - 72}C${WIDTH - 30} 40 ${WIDTH - 18} 74 ${WIDTH - 10} 132L${WIDTH} 196V250Q${WIDTH} 264 ${WIDTH - 14} 264H14Q0 264 0 250V62Q0 40 22 40Z`}
          // The paint shop changes this colour.
          style={{ fill: 'var(--bus-paint, #c8231f)' }}
        />
        {/* Painted stripes, sweeping down from the back */}
        <path d={`M0 128C70 138 84 190 176 190H${WIDTH - 1}L${WIDTH} 240H0Z`} fill="#ffc629" />
        <path d={`M0 112C78 122 92 181 178 181H${WIDTH - 3}`} fill="none" stroke="#fff" strokeWidth="4" />
        <path d={`M0 248H${WIDTH}`} stroke="#fff" strokeWidth="3" />

        {PASSENGERS.map((who, i) => (
          <g key={who} transform={`translate(${26 + i * WINDOW_STEP} 62)`}>
            <rect width="150" height="110" rx="9" fill="#12302a" />
            <rect x="6" y="20" width="138" height="84" rx="5" fill="#fff3cf" />
            {/* Rolled-up rain shutter */}
            <rect x="6" y="6" width="138" height="11" rx="5.5" fill="#1b7143" />
            <svg x="6" y="20" width="138" height="84" viewBox="0 0 138 84">
              <g className="art-bob" style={{ animationDuration: `${1.1 + i * 0.2}s` }}>
                <g transform="translate(69 62) scale(.86)">
                  <Passenger who={who} />
                </g>
              </g>
            </svg>
          </g>
        ))}

        <text x={(REAR_WHEEL + FRONT_WHEEL) / 2} y="231" textAnchor="middle" className="painted" fontSize={signSize} style={{ fill: 'var(--bus-paint, #c8231f)' }}>
          {sign}
        </text>

        {/* Doorway, with the conductor on the step */}
        <path d={`M${DOOR} 71q0-9 9-9h46q9 0 9 9V252H${DOOR}Z`} fill="#12302a" />
        <path d="M852 78q0-9 9-9h34q9 0 9 9V210H852Z" fill="#31564d" />
        <path d={`M${DOOR + 13} 84V198`} stroke="#ffc629" strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(884 246) scale(.8)">
          <DoorConductor />
        </g>

        {/* Windscreen, with the driver behind it */}
        <path
          d={`M${DOOR + 78} 62H${WIDTH - 58}C${WIDTH - 38} 62 ${WIDTH - 32} 88 ${WIDTH - 25} 140H${DOOR + 78}Z`}
          fill="#12302a"
        />
        <path d="M929 68H945C960 68 965 90 971 134H929Z" fill="#dff1f5" />
        <svg x="929" y="68" width="42" height="66" viewBox="0 0 42 66">
          <g transform="translate(17 44) scale(.6)">
            <Driver />
          </g>
        </svg>

        {/* Mirror, lights, bumper */}
        <path d={`M${WIDTH - 34} 62L${WIDTH + 6} 72`} className="stroke-trim" strokeWidth="5" />
        <rect x={WIDTH} y="66" width="13" height="38" rx="5" className="fill-trim" />
        <circle cx={WIDTH - 20} cy="214" r="13" fill="#12302a" />
        <circle cx={WIDTH - 20} cy="214" r="9" fill="#fff3cf" />
        <rect x={WIDTH - 66} y="252" width="76" height="14" rx="7" className="fill-trim" />

        {[REAR_WHEEL, FRONT_WHEEL].map((x) => (
          <path key={x} d={`M${x - 52} 264a52 52 0 0 1 104 0Z`} fill="#12302a" />
        ))}
      </g>
      <Wheel x={REAR_WHEEL} />
      <Wheel x={FRONT_WHEEL} />
    </svg>
  );
}

function RoofLuggage() {
  const railEnd = DOOR - 30;
  const gap = (railEnd - 54) / Math.round((railEnd - 54) / 110);
  let posts = '';
  for (let x = 54 + gap; x < railEnd - 1; x += gap) posts += `M${x} 40V28`;

  return (
    <>
      <path d="M96 32q-6-26 22-26h34q26 0 20 26Z" fill="#d9a03c" />
      <path d="M126 6q8-8 18 0" fill="none" className="stroke-trim" strokeWidth="4" strokeLinecap="round" />
      <rect x="182" y="8" width="84" height="24" rx="4" fill="#1b7143" />
      <path d="M204 8v24M244 8v24" stroke="#12302a" strokeWidth="4" />
      <ellipse cx="300" cy="20" rx="27" ry="13" fill="#7a9a3a" />
      <path d={`M54 40V28H${railEnd}V40${posts}`} fill="none" className="stroke-trim" strokeWidth="5" strokeLinejoin="round" />
    </>
  );
}

function Wheel({ x }: Readonly<{ x: number }>) {
  return (
    <g transform={`translate(${x} 264)`}>
      <g className="bus-wheel">
        <circle r="41" fill="#0b1a17" />
        <circle r="24" fill="#ffc629" />
        <circle r="17" fill="#c8231f" />
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <circle key={angle} cy="-11" r="2.6" transform={`rotate(${angle})`} fill="#fff" />
        ))}
        <circle r="5" fill="#fff" />
      </g>
    </g>
  );
}
