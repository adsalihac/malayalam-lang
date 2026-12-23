/** The people on the bus. Faces are plain on purpose; hair and clothes tell them apart. */

export type PassengerName = 'ammamma' | 'kid' | 'chettan' | 'chechi' | 'student';

export const PASSENGERS: PassengerName[] = ['ammamma', 'kid', 'chettan', 'chechi', 'student'];

const LOOKS: Record<PassengerName, React.ReactNode> = {
  ammamma: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#fff" />
      <path d="M-24 4L30 34H-38Z" fill="#ffc629" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#a8693f" />
      <circle cx="0" cy="-58" r="13" fill="#e9ecea" />
      <path d="M-27-22C-30-62 30-62 27-22C20-42-20-42-27-22Z" fill="#e9ecea" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#a8693f" />
      <path d="M-27-22C-26-52 26-52 27-22C16-46-16-46-27-22Z" fill="#e9ecea" />
      <g fill="none" stroke="#12302a" strokeWidth="2.6">
        <circle cx="-10" cy="-28" r="8" />
        <circle cx="10" cy="-28" r="8" />
        <path d="M-2-28h4" />
      </g>
    </>
  ),
  kid: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#fff" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#8a5230" />
      <path d="M-5 4h10l3 26H-8Z" fill="#c8231f" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#8a5230" />
      <path d="M-25-30C-30-66 30-66 25-30C20-40 10-46 0-42C-10-46-20-40-25-30Z" fill="#1d1512" />
      <path d="M0-56q2-12 12-12" fill="none" stroke="#1d1512" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  chettan: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#3f8fb0" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#7a4729" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#7a4729" />
      <path d="M-24-30C-28-62 28-62 24-30C20-46-8-52-24-30Z" fill="#1d1512" />
    </>
  ),
  chechi: (
    <>
      <path d="M-28 6C-38-70 38-70 28 6Z" fill="#1d1512" />
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#1b7143" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#9c5f38" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#9c5f38" />
      <path d="M-25-26C-28-66 28-66 25-26C18-42 6-47 0-47C-6-47-18-42-25-26Z" fill="#1d1512" />
      <g fill="#fff">
        <circle cx="24" cy="-46" r="5" />
        <circle cx="29" cy="-38" r="5" />
        <circle cx="31" cy="-29" r="5" />
      </g>
    </>
  ),
  student: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#c8231f" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#b87a4d" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#b87a4d" />
      <path d="M-25-28C-28-64 28-64 25-28C18-44-18-44-25-28Z" fill="#33211a" />
      <path d="M-28-28C-28-68 28-68 28-28" fill="none" stroke="#ffc629" strokeWidth="5" />
      <rect x="-33" y="-36" width="10" height="18" rx="5" fill="#ffc629" />
      <rect x="23" y="-36" width="10" height="18" rx="5" fill="#ffc629" />
    </>
  ),
};

/** Head and shoulders, drawn around the chin and about 76 wide. */
export function Passenger({ who }: Readonly<{ who: PassengerName }>) {
  return LOOKS[who];
}

/** At the wheel, drawn around the chin. */
export function Driver() {
  return (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#c9a566" />
      <path d="M-30 9l14-6v8l-15 6ZM30 9l-14-6v8l15 6Z" fill="#8a6d3b" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#8a5230" />
      <path d="M-13 1L0 14L13 1L8-2L0 6L-8-2Z" fill="#fff3cf" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#8a5230" />
      <path d="M-24-28C-26-40-24-46-20-48H20C24-46 26-40 24-28L20-36H-20Z" fill="#cfd4d1" />
      <path d="M-27-40C-29-62 29-62 27-40Z" fill="#8a6d3b" />
      <path d="M-29-41H29Q22-34 0-34T-29-41Z" fill="#12302a" />
      <g fill="none" stroke="#12302a" strokeWidth="7">
        <ellipse cx="0" cy="33" rx="31" ry="13" />
      </g>
      <circle cx="-29" cy="28" r="8" fill="#8a5230" />
      <circle cx="29" cy="28" r="8" fill="#8a5230" />
    </>
  );
}

/** Stands on y = 0, about 200 tall, holding out a ticket. */
export function Conductor() {
  return (
    <>
      <path d="M-21-82H21L19-6H4L0-58L-4-6H-19Z" fill="#8a6d3b" />
      <path d="M-24 0q0-8 9-8h11V0ZM24 0q0-8-9-8H4V0Z" fill="#12302a" />
      <g className="art-wave">
        <path d="M20-130L44-116L54-146" fill="none" stroke="#c9a566" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" />
        <g transform="translate(46 -204)">
          <path d="M0 0H30V44L25 40L20 44L15 40L10 44L5 40L0 44Z" fill="#fff" />
          <path d="M6 9H24M6 17H24M6 25H16" stroke="#c8231f" strokeWidth="3" />
        </g>
        <circle cx="55" cy="-156" r="8" fill="#9c5f38" />
      </g>
      <path d="M-27-130C-26-142-14-146 0-146C14-146 26-142 27-130L24-76H-24Z" fill="#c9a566" />
      <path d="M-20-130L-31-106L-24-88" fill="none" stroke="#c9a566" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-24" y="-82" width="48" height="6" fill="#12302a" />
      <rect x="6" y="-126" width="13" height="12" rx="2" fill="#8a6d3b" />
      <path d="M20-142L-24-86" stroke="#6b3a1c" strokeWidth="5" />
      <path d="M-44-92H-10V-64Q-10-58-16-58H-38Q-44-58-44-64Z" fill="#6b3a1c" />
      <path d="M-44-92H-10V-80Q-27-70-44-80Z" fill="#8f5228" />
      <circle cx="-27" cy="-76" r="3" fill="#ffc629" />
      <circle cx="-26" cy="-92" r="7" fill="#9c5f38" />
      <g transform="translate(0 -148) scale(.84)">
        <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#9c5f38" />
        <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#9c5f38" />
        <path d="M-24-30C-28-62 28-62 24-30C20-46-8-52-24-30Z" fill="#1d1512" />
      </g>
    </>
  );
}

/** The same conductor, in the doorway with both hands low. */
export function DoorConductor() {
  return (
    <>
      <path d="M-21-82H21L19-6H4L0-58L-4-6H-19Z" fill="#8a6d3b" />
      <path d="M-24 0q0-8 9-8h11V0ZM24 0q0-8-9-8H4V0Z" fill="#12302a" />
      <path d="M-27-130C-26-142-14-146 0-146C14-146 26-142 27-130L24-76H-24Z" fill="#c9a566" />
      <path d="M-20-130L-31-106L-24-88" fill="none" stroke="#c9a566" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-24" y="-82" width="48" height="6" fill="#12302a" />
      <rect x="6" y="-126" width="13" height="12" rx="2" fill="#8a6d3b" />
      <path d="M20-142L-24-86" stroke="#6b3a1c" strokeWidth="5" />
      <path d="M-44-92H-10V-64Q-10-58-16-58H-38Q-44-58-44-64Z" fill="#6b3a1c" />
      <path d="M-44-92H-10V-80Q-27-70-44-80Z" fill="#8f5228" />
      <circle cx="-27" cy="-76" r="3" fill="#ffc629" />
      <circle cx="-26" cy="-92" r="7" fill="#9c5f38" />
      <g transform="translate(0 -148) scale(.84)">
        <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#9c5f38" />
        <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#9c5f38" />
        <path d="M-24-30C-28-62 28-62 24-30C20-46-8-52-24-30Z" fill="#1d1512" />
      </g>
      <path d="M20-130L31-106L12-96" fill="none" stroke="#c9a566" strokeWidth="15" strokeLinejoin="round" strokeLinecap="round" />
      <g transform="translate(-4 -140) scale(.9)">
        <path d="M0 0H30V44L25 40L20 44L15 40L10 44L5 40L0 44Z" fill="#fff" />
        <path d="M6 9H24M6 17H24M6 25H16" stroke="#c8231f" strokeWidth="3" />
      </g>
      <circle cx="9" cy="-97" r="8" fill="#9c5f38" />
    </>
  );
}

/** The parakeet who gives hints; fills 200 by 208. */
export function Kili() {
  return (
    <>
      <g className="art-bob">
        <path d="M70 136L6 200L34 204L92 158Z" fill="#1f7d8c" />
        <path d="M104 160v22M126 156v26" stroke="#ff9d2e" strokeWidth="7" strokeLinecap="round" />
        <path d="M92 84C64 96 50 124 54 152C84 178 132 168 148 132C156 112 154 96 150 84Z" fill="#46b35e" />
        <g transform="">
          <path d="M84 104C80 60 92 22 122 22C150 22 162 48 156 78C154 92 152 98 150 106Z" fill="#46b35e" />
          <path d="M85 94C104 112 134 112 153 94L151 108C132 122 104 122 85 108Z" fill="#f08cab" />
          <path d="M150 48C174 46 186 62 176 90C170 80 162 80 150 80Z" fill="#e23b2f" />
          <circle cx="128" cy="60" r="12" fill="#fff" />
          <circle cx="130" cy="60" r="6.5" fill="#12302a" />
        </g>
        <path d="M104 92C76 94 56 118 46 162C74 164 104 150 114 122C118 108 114 94 104 92Z" fill="#2b8a4b" />
      </g>
    </>
  );
}

export function DriverPicture({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="-46 -62 92 112" aria-hidden="true" className={className}>
      <Driver />
    </svg>
  );
}

export function ConductorPicture({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="-46 -212 136 115" aria-hidden="true" className={className}>
      <Conductor />
    </svg>
  );
}

export function KiliPicture({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 -6 200 214" aria-hidden="true" className={className}>
      <Kili />
    </svg>
  );
}
