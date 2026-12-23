'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { BookOpenText, GraduationCap, Check, Code, Gamepad2, House, Monitor, Moon, MoonStar, Sun } from 'lucide-react';
import { LogoMark } from '@/components/art/Logo';
import { useProgress } from '@/hooks/useProgress';
import { LESSONS } from '@/lib/lessons';
import { cn } from '@/lib/utils';
import { FindWord } from './FindWord';
import { Menu, MenuItem } from './Menu';

const LINKS = [
  { href: '/learn', label: 'Learn', short: 'Learn', icon: GraduationCap },
  { href: '/games', label: 'Games', short: 'Games', icon: Gamepad2 },
  { href: '/play', label: 'Playground', short: 'Code', icon: Code },
  { href: '/guide', label: 'Guide', short: 'Guide', icon: BookOpenText },
];

const THEMES = [
  { value: 'system', label: 'Match my device', icon: Monitor },
  { value: 'light', label: 'Day', icon: Sun },
  { value: 'dark', label: 'Night', icon: Moon },
  { value: 'amoled', label: 'Black', icon: MoonStar },
];

export function SiteHeader({ className }: Readonly<{ className?: string }>) {
  const isHere = useIsHere();
  const [done] = useProgress('done');

  return (
    <>
      <header id="top" className={cn('relative z-20 flex h-16 shrink-0 items-center gap-1 bg-surface pl-4 pr-2 md:h-[68px] md:px-5 lg:px-7', className)}>
        <Link href="/" className="group flex items-center gap-2.5 rounded text-[21px] md:text-[23px]">
          <LogoMark className="h-[38px] w-[38px] group-hover:animate-[bus-idle_.18s_ease-in-out_infinite_alternate] md:h-[42px] md:w-[42px]" />
          <span className="painted">MalayalamLang</span>
        </Link>

        <nav aria-label="Main" className="ml-3 hidden md:flex lg:ml-6">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isHere(href) ? 'page' : undefined}
              className={cn(
                'flex h-[68px] items-center gap-2 border-y-[6px] border-transparent px-3 text-lg font-bold hover:border-b-line lg:px-[18px]',
                isHere(href) && 'border-b-sun hover:border-b-sun'
              )}
            >
              <Icon className="hidden h-5 w-5 lg:block" strokeWidth={2.2} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center md:gap-2">
          <FindWord />
          <Link
            href="/learn"
            aria-label={`${done.length} of ${LESSONS.length} tickets collected. Continue learning`}
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded px-1.5 text-[17px] font-extrabold md:flex"
          >
            <svg aria-hidden="true" viewBox="0 0 30 22" className="w-8">
              <path d="M1 1H29V7a4 4 0 0 0 0 8V21H1V15a4 4 0 0 0 0-8Z" fill="#ffc629" />
              <path d="M20 4V18" stroke="#10231e" strokeWidth="2" strokeDasharray="3 2.6" />
            </svg>
            {done.length} / {LESSONS.length}
          </Link>
          <ThemeMenu />
        </div>
      </header>
      <TabBar />
    </>
  );
}

function useIsHere() {
  const pathname = usePathname();
  return (href: string) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

function ThemeMenu() {
  const { theme, setTheme } = useTheme();
  return (
    <Menu
      align="end"
      trigger={
        <button type="button" className="icon-button" aria-label="Change theme">
          <Sun className="h-5 w-5 dark-theme:hidden" />
          <Moon className="hidden h-5 w-5 dark-theme:block" />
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
  );
}

/** The main links on a phone, along the bottom where a thumb reaches. */
function TabBar() {
  const isHere = useIsHere();
  return (
    <nav aria-label="Main" data-tabs="" className="fixed inset-x-0 bottom-0 z-30 flex h-[var(--tabs)] bg-surface shadow-[0_-1px_0_hsl(var(--line))] md:hidden">
      {[{ href: '/', short: 'Home', icon: House }, ...LINKS].map(({ href, short, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isHere(href) ? 'page' : undefined}
          className={cn('flex flex-1 flex-col items-center justify-center gap-0.5 border-t-[5px] border-transparent pb-1 text-[15px] font-bold leading-tight', isHere(href) && 'border-sun')}
        >
          <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          {short}
        </Link>
      ))}
    </nav>
  );
}
