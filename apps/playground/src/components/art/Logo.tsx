/** The letter മ drawn as the front of a bus: round roof, two windows, lamps and wheels. */
export function LogoMark({ className, style }: Readonly<{ className?: string; style?: React.CSSProperties }>) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} style={style}>
      <path d="M10 52H22V58.5Q22 62 18.5 62H13.5Q10 62 10 58.5ZM42 52H54V58.5Q54 62 50.5 62H45.5Q42 62 42 58.5Z" className="fill-[#10231e] dark-theme:fill-[#7d968d]" />
      <path d="M10 43V26.5Q10 9 32 9T54 26.5V43Z" fill="#fff" />
      <path d="M8 21Q14 15.5 21 15.5Q33 15.5 33 27Q33 35.5 24 45" fill="none" stroke="#cf2620" strokeWidth="7.8" />
      <path fillRule="evenodd" d="M4 27Q4 2 32 2T60 27V51Q60 57 54 57H10Q4 57 4 51ZM12 41.5H52V26.5Q52 11.5 32 11.5T12 26.5Z" fill="#cf2620" />
      <circle cx="13.5" cy="49.3" r="4" fill="#ffc629" />
      <circle cx="50.5" cy="49.3" r="4" fill="#ffc629" />
    </svg>
  );
}
