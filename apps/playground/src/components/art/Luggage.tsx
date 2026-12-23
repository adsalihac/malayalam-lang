export type LuggageKind = 'trunk' | 'case' | 'sack' | 'basket';

const BAGS: Record<LuggageKind, React.ReactNode> = {
  trunk: (
    <>
      <path d="M-18-104q0-12 18-12t18 12" fill="none" stroke="#12302a" strokeWidth="7" />
      <rect x="-92" y="-104" width="184" height="104" rx="8" fill="#1b7143" />
      <path d="M-92-76H92" stroke="#12302a" strokeWidth="4" />
      <path d="M-64-104V0M64-104V0" stroke="#125230" strokeWidth="9" />
      <rect x="-10" y="-84" width="20" height="17" rx="3" fill="#ffc629" />
    </>
  ),
  case: (
    <>
      <path d="M-24-126q0-16 24-16t24 16" fill="none" stroke="#12302a" strokeWidth="8" />
      <rect x="-80" y="-126" width="160" height="126" rx="14" fill="#c8231f" />
      <rect x="-80" y="-88" width="160" height="50" fill="#a81c16" />
      <path d="M-52-126V0M52-126V0" stroke="#ffc629" strokeWidth="7" />
    </>
  ),
  sack: (
    <>
      <path d="M-30-116C-14-104 14-104 30-116L20-98C74-84 84-30 70 0H-70C-84-30-74-84-20-98Z" fill="#d9a03c" />
      <path d="M-22-99H22" stroke="#12302a" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  basket: (
    <>
      <path d="M-52-56C-60-96-20-112-6-92C10-118 54-104 50-56Z" fill="#7a9a3a" />
      <path d="M-30-60C-34-86-10-94-4-70M4-62C8-92 32-92 30-62" fill="none" stroke="#ffc629" strokeWidth="11" strokeLinecap="round" />
      <path d="M-66-60H66L52 0H-52Z" fill="#a8703a" />
      <path d="M-62-42H62M-58-22H58" stroke="#7c4e24" strokeWidth="5" />
    </>
  ),
};

/** Where the name is painted and the tag is tied. */
const LABELS = {
  trunk: { name: -28, tag: [98, -74], ink: '#fff' },
  case: { name: -54, tag: [88, -90], ink: '#fff' },
  sack: { name: -34, tag: [66, -58], ink: '#10231e' },
} as const;

/** Stands on y = 0, centred on x = 0. */
export function Luggage({ kind }: Readonly<{ kind: LuggageKind }>) {
  return BAGS[kind];
}

/** A bag with a name painted on it and its value on the tag. */
export function TaggedLuggage({
  kind,
  name,
  value,
}: Readonly<{ kind: keyof typeof LABELS; name: string; value: string }>) {
  const label = LABELS[kind];
  const extra = Math.max(0, value.length - 2);
  return (
    <svg viewBox="-96 -146 296 146" role="img" aria-label={`${name} = ${value}`} className="block w-full">
      <Luggage kind={kind} />
      <text y={label.name} textAnchor="middle" fontSize="25" fill={label.ink} className="painted">{name}</text>
      <g transform={`translate(${label.tag.join(' ')})`}>
        <path d="M-14-26L10 12" stroke="#12302a" strokeWidth="3" />
        <path d={`M0 0H${78 + extra * 13}V42H0L-8 32V10Z`} fill="#fff" />
        <circle cx="8" cy="12" r="3.4" fill="#12302a" />
        <text x={44 + extra * 6} y="29" textAnchor="middle" fontSize="21" fill="#b81f1a" className="painted">{value}</text>
      </g>
    </svg>
  );
}
