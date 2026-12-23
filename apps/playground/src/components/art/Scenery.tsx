/** Pieces of countryside. Each stands on y = 0 and is placed by the scene around it. */

type Place = Readonly<{ x: number; y: number; scale?: number }>;

const put = ({ x, y, scale = 1 }: Place) => `translate(${x} ${y}) scale(${scale})`;

export function Palm({ height = 170, lean = 20, ...place }: Place & Readonly<{ height?: number; lean?: number }>) {
  return (
    <g transform={put(place)}>
      <path d={`M0 0Q${lean * 0.1} ${-height * 0.6} ${lean} ${-height}`} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-trunk" />
      <g transform={`translate(${lean} ${-height})`}>
        <g className="art-sway">
          {[-62, -22, 18, 52].map((angle, i) => (
            <g key={angle} className={i % 2 ? 'fill-palm' : 'fill-palm-light'}>
              <path d="M0 0C22-24 58-22 84 10C56-4 28-2 0 6Z" transform={`rotate(${angle})`} />
              <path d="M0 0C22-24 58-22 84 10C56-4 28-2 0 6Z" transform={`scale(-1 1) rotate(${angle})`} />
            </g>
          ))}
        </g>
        <circle cx="-7" cy="8" r="7" fill="#7a9a3a" />
        <circle cx="8" cy="9" r="7" fill="#69872f" />
      </g>
    </g>
  );
}

export function House(place: Place) {
  return (
    <g transform={put(place)}>
      <rect x="-38" y="-40" width="76" height="40" fill="#fff3cf" />
      <path d="M-54-36L-28-72H28L54-36Z" fill="#c8482a" />
      <path d="M-44-48H44" stroke="#9f3319" strokeWidth="4" />
      <rect x="-9" y="-28" width="18" height="28" rx="2" fill="#825c35" />
      <rect x="-30" y="-28" width="14" height="14" rx="2" fill="#2a6f80" />
      <rect x="16" y="-28" width="14" height="14" rx="2" fill="#2a6f80" />
    </g>
  );
}

export function Boat(place: Place) {
  return (
    <g transform={put(place)}>
      <g className="art-bob">
        <path d="M-46-6C-44-46 38-50 48-6Z" fill="#d9a94f" />
        <path d="M-34-12C-30-34 26-38 36-12" fill="none" stroke="#a97c2c" strokeWidth="4" />
        <path d="M-84-14C-50 2 50 2 86-18C74 18 48 20 0 20C-46 20-72 16-84-14Z" fill="#6b4226" />
      </g>
    </g>
  );
}

export function Flower({ colour, ...place }: Place & Readonly<{ colour: string }>) {
  return (
    <g transform={put(place)}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle key={angle} cy="-6" r="4.6" transform={`rotate(${angle})`} fill={colour} />
      ))}
      <circle r="3.6" fill="#ffc629" />
    </g>
  );
}

export function Cloud(place: Place) {
  return (
    <g transform={put(place)}>
      <path d="M0 40C-26 40-26 8 2 10C8-18 50-20 58 4C86-6 112 40 84 40Z" fill="#fff" className="cloud" />
    </g>
  );
}
