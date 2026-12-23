'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { BookOpenText, GraduationCap, Check, Code, Gamepad2, House, Monitor, Moon, MoonStar, Sun } from 'lucide-react';
import { LogoMark } from '@/components/art/Logo';
import { RankPicture } from '@/components/art/Ranks';
import { usePass } from '@/hooks/usePass';
import { earned, rankOf, wallet } from '@/lib/pass';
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
  const pass = usePass();
  const rank = rankOf(pass ? earned(pass) : 0).rank;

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
          <ThemeMenu />
          {/* The wallet: who you are and what you have to spend */}
          <Link
            href="/pass"
            aria-label={`Your pass: ${rank.name}, ₹${pass ? wallet(pass) : 0} in your wallet`}
            className="button ml-1 h-11 gap-2 rounded bg-sun pl-1.5 pr-3 text-paint [--edge:#b88a00] hover:brightness-95 md:ml-0"
          >
            <span className="flex h-8 w-8 items-start justify-center overflow-hidden rounded-full bg-white">
              <RankPicture rank={rank.id} className={rank.id === 'conductor' ? 'mt-0.5 w-[140%] max-w-none shrink-0' : 'mt-1 w-[86%]'} />
            </span>
            <span className="flex flex-col items-start leading-none">
              <span className="hidden text-[13px] font-bold lg:block">{rank.name}</span>
              <span className="painted text-lg tabular-nums">₹{pass ? wallet(pass) : 0}</span>
            </span>
          </Link>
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
