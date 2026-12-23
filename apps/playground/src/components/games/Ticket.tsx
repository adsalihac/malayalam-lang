import { cn } from '@/lib/utils';

const PAPER = ['#f7b6cc', '#ffd86b', '#a9d9a0', '#9fd0e6', '#f5c09a', '#cdbcec'];

export type TicketState = 'plain' | 'chosen' | 'right' | 'wrong' | 'faded';

/** A choice, printed like a bus ticket with a coloured stub. */
export function Ticket({
  n,
  stub,
  state = 'plain',
  className,
  children,
  ...rest
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  n: number;
  stub: React.ReactNode;
  state?: TicketState;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        'flex w-full items-stretch overflow-hidden rounded border-2 bg-surface text-left enabled:hover:-translate-y-0.5 enabled:hover:border-ink motion-safe:transition-transform',
        state === 'chosen' && 'border-ink bg-sunken',
        state === 'right' && 'border-leaf',
        state === 'wrong' && 'border-bus',
        state === 'faded' && 'opacity-45',
        className
      )}
      {...rest}
    >
      <span
        className="flex w-10 shrink-0 items-center justify-center border-r-2 border-dashed border-[#12302a]/40 font-sans text-base font-extrabold text-[#12302a] sm:w-12"
        style={{ backgroundColor: state === 'right' ? '#7fce8f' : state === 'wrong' ? '#f29b90' : PAPER[n % PAPER.length] }}
      >
        {stub}
      </span>
      <span className="flex min-w-0 flex-1 items-center px-3 py-2 sm:px-5">{children}</span>
    </button>
  );
}

/** A word in a bus window; the green shutter comes down once it is matched. */
export function WindowTile({
  state,
  children,
  ...rest
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { state: 'plain' | 'chosen' | 'wrong' | 'shut'; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden rounded-lg border-[5px] border-[#12302a] bg-[#fff3cf] px-2 pb-1 pt-3 text-lg text-[#12302a] enabled:hover:bg-white',
        state === 'chosen' && 'bg-[#ffc629] enabled:hover:bg-[#ffc629]',
        state === 'wrong' && 'bg-[#f29b90]'
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bg-[#1b7143] bg-[repeating-linear-gradient(0deg,transparent_0_6px,rgb(0_0_0/.18)_6px_8px)] motion-safe:transition-[height] motion-safe:duration-300"
        style={{ height: state === 'shut' ? '100%' : 8 }}
      />
      <span lang="ml" className={cn('painted relative text-xl', state === 'shut' && 'text-white')}>{children}</span>
    </button>
  );
}
