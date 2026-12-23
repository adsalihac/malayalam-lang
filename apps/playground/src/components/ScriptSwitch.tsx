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
    <div role="group" aria-label="Script for keywords" className={cn('flex w-fit shrink-0 rounded border bg-sunken p-0.5', className)}>
      {SCRIPTS.map((s) => (
        <button
          key={s.value}
          type="button"
          lang={s.lang}
          aria-pressed={value === s.value}
          onClick={() => onChange(s.value)}
          className={cn(
            'h-[34px] rounded-[4px] px-3 text-[15px] font-semibold text-soft hover:text-ink',
            value === s.value && 'bg-surface text-ink'
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
