import { cn } from '@/lib/utils';

/** A line bus, side on, that drives in when the page opens. */
export function Bus({ words }: Readonly<{ words: string[] }>) {
  return (
    <div className="overflow-hidden" aria-hidden="true">
      <div className="bus-arrive mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="relative">
          <div className="mx-[4%] h-2 rounded-t bg-road sm:h-3" />
          <div className="relative overflow-hidden rounded-t-[18px] rounded-b-md bg-[#c8231f] sm:rounded-tr-[44px]">
            <div className="flex gap-1.5 p-2.5 pb-3 sm:gap-2.5 sm:p-4">
              <Windows words={words} count={3} className="flex sm:hidden" />
              <Windows words={words} count={5} className="hidden sm:flex" />
              {/* Windscreen */}
              <div className="h-20 w-[9%] rounded rounded-tr-xl bg-[#12302a] sm:h-32 sm:rounded-tr-[30px]" />
            </div>
            <div className="flex h-9 items-center justify-center bg-[#ffc629] sm:h-12">
              <span lang="ml" className="painted text-xl text-[#c8231f] sm:text-3xl">മലയാളം</span>
            </div>
            <div className="h-9 sm:h-12">
              <div className="mt-2 h-1 bg-white/80 sm:mt-3" />
              <div className="absolute bottom-3 right-0 h-3 w-5 rounded-l-full bg-[#ffe9a8] sm:h-4 sm:w-7" />
            </div>
          </div>
          <Wheel className="left-[14%]" />
          <Wheel className="right-[14%]" />
        </div>
      </div>
      <div className="h-7 bg-road sm:h-9" />
    </div>
  );
}

function Windows({
  words,
  count,
  className,
}: Readonly<{ words: string[]; count: number; className: string }>) {
  return (
    <div className={cn('min-w-0 flex-1 gap-1.5 sm:gap-2.5', className)}>
      {words.slice(0, count).map((word) => (
        <div
          key={word}
          className="flex h-20 min-w-0 flex-1 items-center justify-center rounded bg-[#ffc629] p-1 text-center sm:h-32"
        >
          <span lang="ml" className="painted text-base text-[#12302a] sm:text-2xl lg:text-3xl">
            {word}
          </span>
        </div>
      ))}
    </div>
  );
}

function Wheel({ className }: Readonly<{ className: string }>) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('bus-wheel absolute -bottom-3 h-12 w-12 sm:-bottom-4 sm:h-[72px] sm:w-[72px]', className)}
    >
      <circle cx="20" cy="20" r="20" fill="#0b1a17" />
      <circle cx="20" cy="20" r="10" fill="#cbd6c8" />
      <path d="M20 11v18M11 20h18" stroke="#0b1a17" strokeWidth="2.5" />
    </svg>
  );
}
