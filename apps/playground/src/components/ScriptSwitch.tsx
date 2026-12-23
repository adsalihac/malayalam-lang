'use client';

import type { Script } from '@malayalamlang/core';
import { cn } from '@/lib/utils';

const SCRIPTS: { value: Script; label: string; lang?: string }[] = [
  { value: 'malayalam', label: 'മലയാളം', lang: 'ml' },
  { value: 'manglish', label: 'Manglish' },
];

export function ScriptSwitch({
  value,
  onChange,
  className,
}: Readonly<{ value: Script; onChange: (script: Script) => void; className?: string }>) {
  return (
    <div role="group" aria-label="Script for keywords" className={cn('flex w-fit shrink-0 gap-[3px] rounded-[13px] bg-white/10 p-[3px]', className)}>
      {SCRIPTS.map((s) => (
        <button
          key={s.value}
          type="button"
          lang={s.lang}
          aria-pressed={value === s.value}
          onClick={() => onChange(s.value)}
          className={cn(
            'h-10 rounded px-3 font-bold text-white/85 hover:text-white sm:px-4',
            value === s.value && 'bg-sun text-paint hover:text-paint'
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
