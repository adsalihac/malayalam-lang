import { ArrowRight } from 'lucide-react';

/** A conductor's ticket: where from, where to, and the fare. */
export function BusTicket({
  from,
  to,
  fare,
  number,
  note,
}: Readonly<{ from: string; to: string; fare: string; number: string; note: React.ReactNode }>) {
  return (
    <div className="torn bg-paper-pink px-6 pb-9 pt-5 text-paint">
      <div className="flex justify-between gap-3 font-bold">
        <span lang="ml">മലയാളം ബസ്</span>
        <span className="font-mono">{number}</span>
      </div>
      <div lang="ml" className="painted mt-3.5 flex items-center gap-2.5 text-2xl">
        {from}
        <ArrowRight className="h-5 w-5" strokeWidth={2.6} aria-label="to" />
        {to}
      </div>
      <div className="my-3 border-t-2 border-dashed border-paint/45" />
      <div className="flex items-end justify-between gap-3">
        <span className="painted text-[52px] !leading-none">{fare}</span>
        <span className="text-right leading-snug">{note}</span>
      </div>
    </div>
  );
}
