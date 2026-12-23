'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { findAnything } from '@/lib/find';

/** Search across the language's words, the lessons and the games. */
export function FindWord() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const found = findAnything(query);

  const close = () => dialog.current?.close();
  const move = (to: number) => {
    setActive(to);
    list.current?.children[to]?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (found.length) move((active + (event.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length);
    } else if (event.key === 'Enter' && found[active]) {
      event.preventDefault();
      close();
      router.push(found[active].href);
    }
  };

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="icon-button lg:w-auto lg:px-2" aria-label="Find a word">
        <Search className="h-5 w-5" strokeWidth={2.2} />
        <span className="hidden whitespace-nowrap text-[17px] font-semibold lg:inline">Find a word</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Find a word, lesson or game"
        onClose={() => { setQuery(''); setActive(0); }}
        // A click on the dialog itself is on the backdrop; its content covers the rest.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="mx-auto mt-0 w-full max-w-[640px] bg-surface p-0 text-ink backdrop:bg-[#0a1613]/60 sm:mt-[12vh]"
      >
        <label className="flex h-16 items-center gap-3 border-b-4 border-sun px-5">
          <Search className="h-[22px] w-[22px] shrink-0" strokeWidth={2.4} />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="find-results"
            aria-activedescendant={found[active] ? `find-${active}` : undefined}
            aria-label="Find a word, lesson or game"
            placeholder="if, loop, എങ്കിൽ…"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={onKeyDown}
            className="h-full min-w-0 flex-1 bg-transparent text-xl outline-none placeholder:text-soft"
          />
          <button type="button" onClick={close} className="h-11 rounded px-2 font-semibold text-soft hover:text-ink">Close</button>
        </label>
        <ul ref={list} id="find-results" role="listbox" aria-label="Results" className="max-h-[60dvh] overflow-y-auto">
          {found.map((item, i) => (
            <li key={item.kind + item.title} id={`find-${i}`} role="option" aria-selected={i === active}>
              <Link
                href={item.href}
                tabIndex={-1}
                onClick={close}
                onMouseMove={() => setActive(i)}
                className={cn('flex items-center justify-between gap-3 px-5 py-3 outline-none', i === active && 'bg-sun/30')}
              >
                <span className="min-w-0">
                  <strong className="text-xl">{item.title}</strong>{' '}
                  <span className="pl-1.5 text-soft">{item.detail}</span>
                </span>
                <span className="shrink-0 text-soft">{item.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
        {found.length === 0 && <p className="px-5 py-6 text-lg text-soft">Nothing matches “{query}”.</p>}
      </dialog>
    </>
  );
}
