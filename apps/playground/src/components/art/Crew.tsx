/** The people on the bus. They share one simple face; hair, clothes and mood tell them apart. */

export type PassengerName = 'ammamma' | 'kid' | 'chettan' | 'chechi' | 'student';

export const PASSENGERS: PassengerName[] = ['ammamma', 'kid', 'chettan', 'chechi', 'student'];

type Mood = 'smile' | 'grin' | 'calm' | 'moustache';

/** Ears, to go behind the head and hair. */
function Ears({ skin }: Readonly<{ skin: string }>) {
  return (
    <>
      <circle cx="-22.5" cy="-23" r="5.5" fill={skin} />
      <circle cx="22.5" cy="-23" r="5.5" fill={skin} />
    </>
  );
}

/** Eyes, cheeks and a mouth for a head drawn around the chin. */
function Face({ mood = 'smile', brows = true, eyeY = -25 }: Readonly<{ mood?: Mood; brows?: boolean; eyeY?: number }>) {
  return (
    <g>
      <circle cx="-14.5" cy="-15" r="4.6" fill="#e8523f" opacity=".3" />
      <circle cx="14.5" cy="-15" r="4.6" fill="#e8523f" opacity=".3" />
      {mood === 'calm' ? (
        <path d={`M-12.5 ${eyeY}q4-4.6 8 0M4.5 ${eyeY}q4-4.6 8 0`} fill="none" stroke="#1d1512" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <g className="art-blink">
          <circle cx="-8.5" cy={eyeY} r="3" fill="#1d1512" />
          <circle cx="8.5" cy={eyeY} r="3" fill="#1d1512" />
          <circle cx="-7.4" cy={eyeY - 1.1} r="1" fill="#fff" />
          <circle cx="9.6" cy={eyeY - 1.1} r="1" fill="#fff" />
        </g>
      )}
      {brows && <path d={`M-12.5 ${eyeY - 7.4}q4-2.6 8-.6M4.5 ${eyeY - 8}q4-2 8 .6`} fill="none" stroke="#1d1512" strokeWidth="2" strokeLinecap="round" />}
      {mood === 'grin' && (
        <>
          <path d="M-8.5-13.5H8.5Q8.5-4.6 0-4.6T-8.5-13.5Z" fill="#5a1d17" />
          <path d="M-7.4-13.5H7.4V-11.4H-7.4Z" fill="#fff" />
        </>
      )}
      {mood === 'moustache' && (
        <>
          <path d="M0-16.4C-4-19.6-11-18.4-13.6-13.2C-9.4-14.4-4.6-13.6 0-14.6C4.6-13.6 9.4-14.4 13.6-13.2C11-18.4 4-19.6 0-16.4Z" fill="#1d1512" />
          <path d="M-5-9.6Q0-6.4 5-9.6" fill="none" stroke="#1d1512" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {(mood === 'smile' || mood === 'calm') && (
        <path d="M-6.6-12.4Q0-6 6.6-12.4" fill="none" stroke="#1d1512" strokeWidth="2.4" strokeLinecap="round" />
      )}
    </g>
  );
}

const LOOKS: Record<PassengerName, React.ReactNode> = {
  ammamma: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#fff" />
      <path d="M-24 4L30 34H-38Z" fill="#ffc629" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#a8693f" />
      <circle cx="0" cy="-58" r="13" fill="#e9ecea" />
      <path d="M-27-22C-30-62 30-62 27-22C20-42-20-42-27-22Z" fill="#e9ecea" />
      <Ears skin="#a8693f" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#a8693f" />
      <path d="M-27-22C-26-52 26-52 27-22C16-46-16-46-27-22Z" fill="#e9ecea" />
      <g fill="none" stroke="#12302a" strokeWidth="2.6">
        <circle cx="-10" cy="-28" r="8" />
        <circle cx="10" cy="-28" r="8" />
        <path d="M-2-28h4" />
      </g>
      <circle cx="0" cy="-40" r="2.4" fill="#c8231f" />
      <circle cx="-23.5" cy="-16" r="2.6" fill="#ffc629" />
      <circle cx="23.5" cy="-16" r="2.6" fill="#ffc629" />
      <Face mood="calm" brows={false} eyeY={-27} />
    </>
  ),
  kid: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#fff" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#8a5230" />
      <path d="M-5 4h10l3 26H-8Z" fill="#c8231f" />
      <Ears skin="#8a5230" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#8a5230" />
      <path d="M-25-30C-30-66 30-66 25-30C20-40 10-46 0-42C-10-46-20-40-25-30Z" fill="#1d1512" />
      <path d="M0-56q2-12 12-12" fill="none" stroke="#1d1512" strokeWidth="5" strokeLinecap="round" />
      <path d="M-14 3L0 13L14 3L9-1L0 6L-9-1Z" fill="#e9ecea" />
      <Face mood="grin" />
    </>
  ),
  chettan: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#3f8fb0" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#7a4729" />
      <Ears skin="#7a4729" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#7a4729" />
      <path d="M-24-30C-28-62 28-62 24-30C20-46-8-52-24-30Z" fill="#1d1512" />
      <path d="M-12 2L0 15L12 2L8-1L0 7L-8-1Z" fill="#2f7391" />
      <circle cx="0" cy="22" r="2" fill="#fff" />
      <Face mood="moustache" />
    </>
  ),
  chechi: (
    <>
      <path d="M-28 6C-38-70 38-70 28 6Z" fill="#1d1512" />
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#1b7143" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#9c5f38" />
      <Ears skin="#9c5f38" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#9c5f38" />
      <path d="M-25-26C-28-66 28-66 25-26C18-42 6-47 0-47C-6-47-18-42-25-26Z" fill="#1d1512" />
      <g fill="#fff">
        <circle cx="24" cy="-46" r="5" />
        <circle cx="29" cy="-38" r="5" />
        <circle cx="31" cy="-29" r="5" />
      </g>
      <path d="M-11 1Q0 12 11 1" fill="none" stroke="#ffc629" strokeWidth="2.6" />
      <circle cx="0" cy="-39" r="2.4" fill="#c8231f" />
      <circle cx="-23.5" cy="-15" r="3" fill="#ffc629" />
      <Face />
    </>
  ),
  student: (
    <>
      <path d="M-38 34C-38 8-22 0 0 0C22 0 38 8 38 34Z" fill="#c8231f" />
      <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#b87a4d" />
      <Ears skin="#b87a4d" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#b87a4d" />
      <path d="M-25-28C-28-64 28-64 25-28C18-44-18-44-25-28Z" fill="#33211a" />
      <path d="M-28-28C-28-68 28-68 28-28" fill="none" stroke="#ffc629" strokeWidth="5" />
      <rect x="-33" y="-36" width="10" height="18" rx="5" fill="#ffc629" />
      <rect x="23" y="-36" width="10" height="18" rx="5" fill="#ffc629" />
      <path d="M-10 0Q0 9 10 0L7-2Q0 4-7-2Z" fill="#9c1a17" />
      <Face mood="calm" />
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
      <Ears skin="#8a5230" />
      <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#8a5230" />
      <path d="M-24-28C-26-40-24-46-20-48H20C24-46 26-40 24-28L20-36H-20Z" fill="#cfd4d1" />
      <path d="M-27-40C-29-62 29-62 27-40Z" fill="#8a6d3b" />
      <path d="M-29-41H29Q22-34 0-34T-29-41Z" fill="#12302a" />
      <circle cx="0" cy="-49" r="4" fill="#ffc629" />
      <Face mood="moustache" brows={false} eyeY={-24} />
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
      <path d="M-12-146L0-132L12-146L8-150L0-140L-8-150Z" fill="#e2c489" />
      <path d="M20-142L-24-86" stroke="#6b3a1c" strokeWidth="5" />
      <path d="M-44-92H-10V-64Q-10-58-16-58H-38Q-44-58-44-64Z" fill="#6b3a1c" />
      <path d="M-44-92H-10V-80Q-27-70-44-80Z" fill="#8f5228" />
      <circle cx="-27" cy="-76" r="3" fill="#ffc629" />
      <circle cx="-26" cy="-92" r="7" fill="#9c5f38" />
      <g transform="translate(0 -148) scale(.84)">
        <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#9c5f38" />
        <Ears skin="#9c5f38" />
        <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#9c5f38" />
        <path d="M-24-30C-28-62 28-62 24-30C20-46-8-52-24-30Z" fill="#1d1512" />
        <Face />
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
      <path d="M-12-146L0-132L12-146L8-150L0-140L-8-150Z" fill="#e2c489" />
      <path d="M20-142L-24-86" stroke="#6b3a1c" strokeWidth="5" />
      <path d="M-44-92H-10V-64Q-10-58-16-58H-38Q-44-58-44-64Z" fill="#6b3a1c" />
      <path d="M-44-92H-10V-80Q-27-70-44-80Z" fill="#8f5228" />
      <circle cx="-27" cy="-76" r="3" fill="#ffc629" />
      <circle cx="-26" cy="-92" r="7" fill="#9c5f38" />
      <g transform="translate(0 -148) scale(.84)">
        <rect x="-8" y="-6" width="16" height="16" rx="6" fill="#9c5f38" />
        <Ears skin="#9c5f38" />
        <ellipse cx="0" cy="-26" rx="23" ry="26" fill="#9c5f38" />
        <path d="M-24-30C-28-62 28-62 24-30C20-46-8-52-24-30Z" fill="#1d1512" />
        <Face />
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
    <g className="art-bob">
      <path d="M70 136L6 200L34 204L92 158Z" fill="#1f7d8c" />
      <path d="M64 142L22 196L40 198L84 156Z" fill="#2aa0a8" />
      <path d="M104 160v22M126 156v26" stroke="#ff9d2e" strokeWidth="7" strokeLinecap="round" />
      <path d="M94 184h16M116 184h16" stroke="#ff9d2e" strokeWidth="6" strokeLinecap="round" />
      <path d="M92 84C64 96 50 124 54 152C84 178 132 168 148 132C156 112 154 96 150 84Z" fill="#46b35e" />
      <path d="M118 110C108 128 110 150 124 162C140 154 150 140 150 118Z" fill="#7fd38c" opacity=".7" />
      <path d="M84 104C80 60 92 22 122 22C150 22 162 48 156 78C154 92 152 98 150 106Z" fill="#46b35e" />
      <path d="M104 26C108 12 118 8 126 12C120 16 118 20 120 24Z" fill="#2b8a4b" />
      <path d="M85 94C104 112 134 112 153 94L151 108C132 122 104 122 85 108Z" fill="#f08cab" />
      <path d="M85 93C104 111 134 111 153 93L152.5 97C133 114 105 114 85.5 97Z" fill="#12302a" />
      <path d="M150 46C176 44 188 62 176 92C170 80 162 78 150 78Z" fill="#e23b2f" />
      <path d="M150 78C160 78 168 82 172 90C164 94 156 92 150 88Z" fill="#b82a22" />
      <circle cx="152" cy="56" r="2" fill="#8f1d18" />
      <g className="art-blink">
        <circle cx="128" cy="58" r="13" fill="#fff" />
        <circle cx="131" cy="58" r="7.5" fill="#12302a" />
        <circle cx="133.5" cy="55" r="2.6" fill="#fff" />
      </g>
      <circle cx="113" cy="80" r="6" fill="#ffb1c8" />
      <path d="M104 92C76 94 56 118 46 162C74 164 104 150 114 122C118 108 114 94 104 92Z" fill="#2b8a4b" />
      <path d="M92 110C78 118 68 132 62 150M102 114C90 124 82 138 78 154" fill="none" stroke="#1f6e3a" strokeWidth="3.4" strokeLinecap="round" />
    </g>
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
