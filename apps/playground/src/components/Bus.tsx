import { cn } from '@/lib/utils';

const WINDOW_STEP = 164;

/** The home page scene: a line bus pulls in, with a word in each window. */
export function BusScene({ words }: Readonly<{ words: string[] }>) {
  return (
    <div className="relative isolate overflow-hidden pt-6 sm:pt-14" aria-hidden="true">
      <Scenery />
      {/* Shrinks on short screens so the whole bus is in view with the heading. */}
      <div className="relative mx-auto max-w-[clamp(40rem,calc((100dvh-33rem)*3.2),72rem)] px-3 pb-3 sm:px-6 sm:pb-5">
        <Bus words={words.slice(0, 3)} className="sm:hidden" />
        <Bus words={words} className="hidden sm:block" />
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-9 bg-road sm:h-16">
        <div className="mt-6 h-[3px] bg-[repeating-linear-gradient(90deg,#ffc629_0_36px,transparent_36px_72px)] sm:mt-12" />
      </div>
    </div>
  );
}

function Bus({ words, className }: Readonly<{ words: string[]; className: string }>) {
  const door = 26 + words.length * WINDOW_STEP;
  const width = door + 158;
  const rearWheel = 150;
  const frontWheel = door - 62;

  return (
    <svg viewBox={`-2 -6 ${width + 22} 312`} className={cn('bus-arrive w-full overflow-visible', className)}>
      <g className="bus-body">
        <Luggage end={door} />

        <path
          d={`M22 40H${width - 72}C${width - 30} 40 ${width - 18} 74 ${width - 10} 132L${width} 196V250Q${width} 264 ${width - 14} 264H14Q0 264 0 250V62Q0 40 22 40Z`}
          fill="#c8231f"
        />
        {/* Painted stripes, sweeping down from the back */}
        <path d={`M0 128C70 138 84 190 176 190H${width - 1}L${width} 240H0Z`} fill="#ffc629" />
        <path d={`M0 112C78 122 92 181 178 181H${width - 3}`} fill="none" stroke="#fff" strokeWidth="4" />
        <path d={`M0 248H${width}`} stroke="#fff" strokeWidth="3" />

        {words.map((word, i) => (
          <g key={word} transform={`translate(${26 + i * WINDOW_STEP} 62)`}>
            <rect width="150" height="110" rx="9" fill="#12302a" />
            <rect x="6" y="20" width="138" height="84" rx="5" fill="#fff3cf" />
            {/* Rolled-up rain shutter */}
            <rect x="6" y="6" width="138" height="11" rx="5.5" fill="#1b7143" />
            <text
              x="75"
              y="73"
              textAnchor="middle"
              className="painted"
              fontSize="24.5"
              fill="#12302a"
            >
              {word}
            </text>
          </g>
        ))}

        <text x={(rearWheel + frontWheel) / 2} y="231" textAnchor="middle" className="painted" fontSize="43" fill="#c8231f">
          മലയാളം
        </text>

        {/* Doorway with steps and a rail */}
        <path d={`M${door} 71q0-9 9-9h46q9 0 9 9V252H${door}Z`} fill="#12302a" />
        <path d={`M${door + 10} 232h54M${door + 10} 212h54`} stroke="#5f7a71" strokeWidth="4" />
        <path d={`M${door + 13} 84V198`} stroke="#ffc629" strokeWidth="5" strokeLinecap="round" />

        {/* Windscreen, mirror, lights, bumper */}
        <path
          d={`M${door + 78} 62H${width - 58}C${width - 38} 62 ${width - 32} 88 ${width - 25} 140H${door + 78}Z`}
          fill="#12302a"
        />
        <path d={`M${door + 88} 130L${door + 112} 70h14L${door + 102} 130Z`} fill="#fff" opacity=".16" />
        <path d={`M${width - 34} 62L${width + 6} 72`} className="stroke-trim" strokeWidth="5" />
        <rect x={width} y="66" width="13" height="38" rx="5" className="fill-trim" />
        <circle cx={width - 20} cy="214" r="13" fill="#12302a" />
        <circle cx={width - 20} cy="214" r="9" fill="#fff3cf" />
        <rect x={width - 66} y="252" width="76" height="14" rx="7" className="fill-trim" />

        {[rearWheel, frontWheel].map((x) => (
          <path key={x} d={`M${x - 52} 264a52 52 0 0 1 104 0Z`} fill="#12302a" />
        ))}
      </g>
      <Wheel x={rearWheel} />
      <Wheel x={frontWheel} />
    </svg>
  );
}

function Luggage({ end }: Readonly<{ end: number }>) {
  const railEnd = end - 30;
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
      <path
        d={`M54 40V28H${railEnd}V40${posts}`}
        fill="none"
        className="stroke-trim"
        strokeWidth="5"
        strokeLinejoin="round"
      />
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

/**
 * Low hills and coconut palms, in quiet tones of the page colour. The hills
 * stretch with the page; the palms are sized by the scene's height, so they are
 * whole at any width.
 */
function Scenery() {
  return (
    <div className="absolute inset-x-0 bottom-8 top-0 -z-20 sm:bottom-14">
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/4 w-full">
        <path
          d="M0 142C150 56 300 70 440 126C600 40 780 30 930 112C1080 48 1260 40 1440 112V300H0Z"
          className="fill-sunken"
        />
      </svg>
      <svg viewBox="0 0 330 350" className="absolute bottom-0 left-0 h-full fill-line stroke-line">
        <Palm x={92} height={262} lean={22} />
        <Palm x={232} height={176} lean={-14} />
      </svg>
      <svg viewBox="0 0 330 350" className="absolute bottom-0 right-0 h-full fill-line stroke-line">
        <Palm x={98} height={186} lean={14} />
        <Palm x={240} height={270} lean={-22} />
      </svg>
    </div>
  );
}

function Palm({ x, height, lean }: Readonly<{ x: number; height: number; lean: number }>) {
  return (
    <g transform={`translate(${x} 356)`}>
      <path
        d={`M0 0Q${lean * 0.1} ${-height * 0.6} ${lean} ${-height}`}
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <g transform={`translate(${lean} ${-height})`} stroke="none">
        {[-62, -22, 18, 52].map((angle) => (
          <g key={angle}>
            <path d="M0 0C22-24 58-22 84 10C56-4 28-2 0 6Z" transform={`rotate(${angle})`} />
            <path d="M0 0C22-24 58-22 84 10C56-4 28-2 0 6Z" transform={`scale(-1 1) rotate(${angle + 8})`} />
          </g>
        ))}
        <circle cx="-7" cy="9" r="7" />
        <circle cx="7" cy="10" r="7" />
      </g>
    </g>
  );
}
