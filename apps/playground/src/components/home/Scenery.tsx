/**
 * Sky, hills and palms behind the bus. Hills stretch with the page; everything
 * else is sized by the scene's height, so nothing is cut off at any width.
 */
export function Scenery() {
  return (
    <div className="absolute inset-x-0 bottom-8 top-0 -z-20 sm:bottom-14">
      {/* The sun by day, the moon by night */}
      <svg viewBox="0 0 200 200" className="absolute bottom-[34%] right-[17%] h-[62%]">
        <circle cx="100" cy="100" r="96" className="fill-[#ffc629] dark-theme:fill-[#f3ead0]" opacity=".35" />
        <circle cx="100" cy="100" r="72" className="fill-[#ffc629] dark-theme:fill-[#f3ead0]" />
      </svg>
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/4 w-full">
        <path d="M0 122C130 20 250 40 400 116C560 10 720 0 900 96C1060 20 1260 10 1440 92V300H0Z" className="fill-hill-far" />
        <path d="M0 196C190 110 330 140 520 206C700 130 880 140 1010 196C1180 130 1320 140 1440 186V300H0Z" className="fill-hill-near" />
      </svg>
      <svg viewBox="0 0 470 350" className="absolute bottom-0 left-0 h-full">
        <House x={352} />
        <Palm x={92} height={262} lean={22} />
        <Palm x={232} height={176} lean={-14} />
      </svg>
      <svg viewBox="0 0 470 350" className="absolute bottom-0 right-0 h-full">
        <House x={118} />
        <Palm x={238} height={186} lean={14} />
        <Palm x={380} height={270} lean={-22} />
      </svg>
    </div>
  );
}

function Palm({ x, height, lean }: Readonly<{ x: number; height: number; lean: number }>) {
  return (
    <g transform={`translate(${x} 356)`}>
      <path d={`M0 0Q${lean * 0.1} ${-height * 0.6} ${lean} ${-height}`} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-trunk" />
      <g transform={`translate(${lean} ${-height})`}>
        {[-62, -22, 18, 52].map((angle, i) => (
          <g key={angle} className={i % 2 ? 'fill-palm' : 'fill-palm-light'}>
            <path d="M0 0C22-24 58-22 84 10C56-4 28-2 0 6Z" transform={`rotate(${angle})`} />
            <path d="M0 0C22-24 58-22 84 10C56-4 28-2 0 6Z" transform={`scale(-1 1) rotate(${angle + 8})`} />
          </g>
        ))}
        <g className="fill-trunk">
          <circle cx="-7" cy="9" r="7.5" />
          <circle cx="7" cy="10" r="7.5" />
        </g>
      </g>
    </g>
  );
}

function House({ x }: Readonly<{ x: number }>) {
  return (
    <g transform={`translate(${x} 356)`} className="hidden dark-theme:brightness-50 sm:block">
      <rect x="-52" y="-62" width="104" height="62" fill="#f7ead0" />
      <path d="M-68-58L-34-100H34L68-58Z" fill="#c9502f" />
      <path d="M-60-68H60M-51-79H51M-42-90H42" stroke="#a8421f" strokeWidth="3" />
      <rect x="-12" y="-42" width="24" height="42" fill="#6b4a25" />
      <rect x="-42" y="-42" width="19" height="19" fill="#ffd978" stroke="#6b4a25" strokeWidth="4" />
      <rect x="23" y="-42" width="19" height="19" fill="#ffd978" stroke="#6b4a25" strokeWidth="4" />
    </g>
  );
}

/** Clouds by day, stars by night, around the heading. */
export function Sky() {
  return (
    <div className="absolute inset-0 -z-30 overflow-hidden" aria-hidden="true">
      {[
        { left: '3%', top: '22%', width: 170 },
        { left: '86%', top: '27%', width: 170 },
        { left: '72%', top: '46%', width: 120 },
        { left: '17%', top: '52%', width: 110 },
      ].map((cloud) => (
        <svg key={cloud.left} viewBox="0 0 120 48" className="cloud absolute hidden sm:block" style={cloud}>
          <path d="M20 44Q2 44 2 32Q2 21 15 21Q19 6 37 8Q49-3 65 6Q83 2 88 19Q104 14 112 26Q121 44 102 44Z" fill="#fff" />
        </svg>
      ))}
      <div className="stars absolute inset-0" />
    </div>
  );
}
