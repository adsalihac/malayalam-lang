import { cn } from '@/lib/utils';

/** The coloured strip that says how an attempt went. */
export function Verdict({
  good,
  children,
  action,
}: Readonly<{ good: boolean; children: React.ReactNode; action?: React.ReactNode }>) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5',
        good ? 'bg-[#1b7143] text-white' : 'bg-[#ffc629] text-[#12302a]'
      )}
    >
      <p className="min-w-[14ch] flex-1 text-lg font-semibold leading-snug">{children}</p>
      {action}
    </div>
  );
}

export const VERDICT_BUTTON = 'button bg-white text-[#12302a] outline-white hover:bg-[#fff3cf]';
