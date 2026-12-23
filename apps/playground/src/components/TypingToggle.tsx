'use client';

import { Keyboard } from 'lucide-react';
import { useTyping } from '@/hooks/useTyping';
import { cn } from '@/lib/utils';

/** Switches on turning keywords typed in English letters into Malayalam. */
export function TypingToggle({ className }: Readonly<{ className?: string }>) {
  const [on, setOn] = useTyping();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      title="Type a keyword in English letters, like enkil, and it turns into Malayalam"
      onClick={() => setOn(!on)}
      className={cn('icon-button gap-2.5 px-2 font-semibold', className)}
    >
      <Keyboard className="h-5 w-5 text-sun" />
      <span className="sr-only xl:not-sr-only">Type in Manglish</span>
      <span aria-hidden="true" className={cn('relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors', on ? 'bg-sun' : 'bg-white/25')}>
        <span className={cn('absolute top-[3px] h-5 w-5 rounded-full transition-[left]', on ? 'left-[23px] bg-paint' : 'left-[3px] bg-white')} />
      </span>
    </button>
  );
}
