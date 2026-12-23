import type { RankId } from '@/lib/pass';
import { BusFront } from './BusStand';
import { Conductor, Driver, Passenger } from './Crew';

/** Who you are at each rank. Each is drawn to its own height; `className` sets the width. */
export function RankPicture({ rank, className }: Readonly<{ rank: RankId; className?: string }>) {
  if (rank === 'owner') {
    return (
      <span className={className}>
        <BusFront colour="#c8231f" shade="#8d1410" sign="എന്റെ ബസ്" load="trunk" />
      </span>
    );
  }
  const box = { passenger: '-46 -80 92 116', conductor: '-52 -212 124 216', driver: '-46 -62 92 112' }[rank];
  return (
    <svg viewBox={box} aria-hidden="true" className={className}>
      {rank === 'passenger' && <Passenger who="kid" />}
      {rank === 'conductor' && <Conductor />}
      {rank === 'driver' && <Driver />}
    </svg>
  );
}
