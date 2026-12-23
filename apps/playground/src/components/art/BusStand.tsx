import { Driver, Passenger } from './Crew';
import { Luggage, type LuggageKind } from './Luggage';

/** A bus seen from the front, with its destination on the board. */
export function BusFront({
  colour,
  shade,
  sign,
  load,
}: Readonly<{ colour: string; shade: string; sign: string; load: LuggageKind }>) {
  return (
    <svg viewBox="-140 -346 280 348" aria-hidden="true" className="block w-full">
      <g transform="translate(-34 -262) scale(.5)">
        <Luggage kind={load} />
      </g>
      <g transform="translate(52 -262) scale(.44)">
        <Luggage kind="sack" />
      </g>
      <rect x="-104" y="-18" width="40" height="20" rx="4" fill="#0b1a17" />
      <rect x="64" y="-18" width="40" height="20" rx="4" fill="#0b1a17" />
      <path d="M-118-232Q-118-262-88-262H88Q118-262 118-232V-24Q118-14 108-14H-108Q-118-14-118-24Z" fill={colour} />
      <rect x="-118" y="-92" width="236" height="38" fill="#ffc629" />
      <path d="M-118-96H118" stroke="#fff" strokeWidth="4" />
      <rect x="-92" y="-252" width="184" height="38" rx="6" fill="#12302a" />
      <text y="-224" textAnchor="middle" className="painted" fontSize="27" fill="#ffc629">{sign}</text>
      <rect x="-104" y="-206" width="208" height="104" rx="12" fill="#12302a" />
      <svg x="-97" y="-199" width="194" height="90" viewBox="0 0 194 90">
        <rect width="194" height="90" rx="6" fill="#dff1f5" />
        <g transform="translate(50 56)">
          <Driver />
        </g>
        <path d="M118 90L160 0H184L142 90Z" fill="#fff" opacity=".6" />
      </svg>
      <path d="M0-206V-102" stroke="#12302a" strokeWidth="5" />
      <path d="M-118-196h-14v34h8M118-196h14v34h-8" fill="none" stroke="#12302a" strokeWidth="7" />
      <g fill="#fff3cf" stroke="#12302a" strokeWidth="5">
        <circle cx="-88" cy="-73" r="13" />
        <circle cx="88" cy="-73" r="13" />
      </g>
      <rect x="-46" y="-84" width="92" height="22" rx="4" fill="#12302a" />
      <path d="M-38-77H38M-38-69H38" stroke="#5f7a71" strokeWidth="3" />
      <rect x="-34" y="-46" width="68" height="22" rx="3" fill="#fff" />
      <text y="-29" textAnchor="middle" className="font-mono font-semibold" fontSize="16" fill="#10231e">KL 01</text>
      <rect x="-112" y="-24" width="224" height="14" rx="7" fill={shade} />
    </svg>
  );
}

/** A bus shelter standing on y = 0, 250 wide and 172 tall, with two people on the bench. */
export function Shelter() {
  return (
    <>
      <path d="M18-140V0M232-140V0" stroke="#12302a" strokeWidth="9" />
      <rect x="24" y="-104" width="202" height="88" fill="#d8eef2" />
      <g transform="translate(72 -42) scale(.8)">
        <Passenger who="student" />
      </g>
      <g transform="translate(146 -42) scale(.8)">
        <Passenger who="chechi" />
      </g>
      <rect x="24" y="-24" width="202" height="12" fill="#825c35" />
      <path d="M0-172H250L238-138H12Z" fill="#c8231f" />
      <text x="125" y="-147" textAnchor="middle" className="painted" fontSize="23" fill="#fff">ബസ് സ്റ്റോപ്പ്</text>
    </>
  );
}
