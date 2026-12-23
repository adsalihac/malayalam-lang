import { X } from 'lucide-react';
import { ConductorPicture, KiliPicture } from '@/components/art/Crew';
import { cn } from '@/lib/utils';

const KINDS = {
  /** The conductor hands over a ticket. */
  good: { colours: 'bg-good text-good-ink', art: <ConductorPicture className="-mb-3 w-[104px] shrink-0 self-end sm:w-[124px]" /> },
  /** Kili has an idea. */
  hint: { colours: 'bg-hint text-hint-ink', art: <KiliPicture className="w-12 shrink-0 sm:w-[60px]" /> },
  bad: { colours: 'bg-bad text-bad-ink', art: <X className="h-9 w-9 shrink-0" strokeWidth={3} aria-hidden="true" /> },
};

/** A full-width band that says how an attempt went, or helps with the next one. */
export function Verdict({
  kind,
  title,
  children,
  action,
}: Readonly<{ kind: keyof typeof KINDS; title?: React.ReactNode; children: React.ReactNode; action?: React.ReactNode }>) {
  const { colours, art } = KINDS[kind];
  return (
    <div role="status" className={cn('flex flex-wrap items-center gap-x-6 gap-y-3 overflow-hidden px-5 py-3 sm:px-8', colours)}>
      <div className="flex min-w-0 flex-[1_1_300px] items-center gap-5">
        {art}
        <p className="min-w-0 flex-1 py-1 text-lg leading-snug">
          {title && <strong className="painted block text-[28px] !leading-snug">{title}</strong>}
          {children}
        </p>
      </div>
      {action && <div className="flex flex-wrap items-center gap-2 pb-1">{action}</div>}
    </div>
  );
}
