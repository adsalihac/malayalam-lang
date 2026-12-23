'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Check, Monitor, Moon, MoonStar, Sun } from 'lucide-react';
import { Menu, MenuItem } from './Menu';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/learn', label: 'Learn' },
  { href: '/games', label: 'Games' },
  { href: '/play', label: 'Playground' },
];

const THEMES = [
  { value: 'system', label: 'Match my device', icon: Monitor },
  { value: 'light', label: 'Day', icon: Sun },
  { value: 'dark', label: 'Night', icon: Moon },
  { value: 'amoled', label: 'Black', icon: MoonStar },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const isHere = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="flex h-16 shrink-0 items-center gap-1 border-b bg-surface px-4 sm:px-6">
      <Link href="/" className="mr-auto flex items-center gap-2.5 rounded">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" width={38} height={38} />
        <span className="painted hidden text-[22px] xs:block">
          Malayalam<span className="text-bus-text">Lang</span>
        </span>
        <span className="sr-only xs:hidden">MalayalamLang</span>
      </Link>

      <nav aria-label="Main" className="flex items-center">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={isHere(href) ? 'page' : undefined}
            className={cn(
              'flex h-16 items-center border-y-[3px] border-transparent px-2 text-[15px] font-semibold text-soft hover:text-ink xs:px-3 sm:px-4',
              isHere(href) && 'border-b-bus text-ink'
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      <Menu
        align="end"
        trigger={
          <button type="button" className="button button-quiet w-10 !px-0" aria-label="Change theme">
            <Sun className="h-[18px] w-[18px]" />
          </button>
        }
      >
        {THEMES.map(({ value, label, icon: Icon }) => (
          <MenuItem key={value} onSelect={() => setTheme(value)}>
            <Icon className="h-4 w-4 text-soft" />
            {label}
            {theme === value && <Check className="ml-auto h-4 w-4" aria-label="Selected" />}
          </MenuItem>
        ))}
      </Menu>
    </header>
  );
}
