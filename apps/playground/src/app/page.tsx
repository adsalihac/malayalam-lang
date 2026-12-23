import Link from 'next/link';
import { KEYWORDS } from '@malayalamlang/core';
import { BusScene } from '@/components/Bus';
import { BusFromAbove } from '@/components/games/DriveBoard';
import { BusStop } from '@/components/home/BusStop';
import { Command } from '@/components/home/Command';
import { DriveDemo } from '@/components/home/DriveDemo';
import { MistakeDemo } from '@/components/home/MistakeDemo';
import { ProgramViews } from '@/components/home/ProgramViews';
import { Sky } from '@/components/home/Scenery';
import { SiteHeader } from '@/components/SiteHeader';
import { MEANINGS } from '@/components/WordList';
import { DRIVE_LEVELS } from '@/lib/games/drive';
import { GUESS_QUESTIONS } from '@/lib/games/guess';
import { ORDER_PUZZLES } from '@/lib/games/order';
import { LESSONS } from '@/lib/lessons';

const REPO = 'https://github.com/adsalihac/malayalam-lang';

const FOOTER_LINKS = [
  { href: REPO, label: 'GitHub' },
  { href: `${REPO}/blob/main/docs/SYNTAX.md`, label: 'Syntax guide' },
  { href: `${REPO}/blob/main/CONTRIBUTING.md`, label: 'Contribute' },
  { href: 'https://buymeacoffee.com/adsalihac', label: 'Buy me a coffee' },
];

/** Write, run, learn, fix, share. */
const BUS_WORDS = ['എഴുതാം', 'ഓടിക്കാം', 'പഠിക്കാം', 'തിരുത്താം', 'പങ്കിടാം'];

/** Grid places for the ten stops: the second row runs right to left. */
const ROUTE_COLUMNS = [
  'sm:col-start-1 sm:row-start-1',
  'sm:col-start-2 sm:row-start-1',
  'sm:col-start-3 sm:row-start-1',
  'sm:col-start-4 sm:row-start-1',
  'sm:col-start-5 sm:row-start-1',
  'sm:col-start-5 sm:row-start-2',
  'sm:col-start-4 sm:row-start-2',
  'sm:col-start-3 sm:row-start-2',
  'sm:col-start-2 sm:row-start-2',
  'sm:col-start-1 sm:row-start-2',
];

const GAMES = [
  { href: '/games/drive', title: 'Drive the bus', text: `${DRIVE_LEVELS.length} roads to steer through`, paper: '#ffd86b' },
  { href: '/games/order', title: 'Put the lines in order', text: `${ORDER_PUZZLES.length} shuffled programs`, paper: '#f7b6cc' },
  { href: '/games/guess', title: 'What will it show?', text: `${GUESS_QUESTIONS.length} programs to read`, paper: '#a9d9a0' },
  { href: '/games/words', title: 'Match the words', text: 'Keywords against the clock', paper: '#9fd0e6' },
];

const QUESTIONS = [
  {
    q: 'Do I need to know programming already?',
    a: 'No. The first lesson starts with showing one word on the screen, and each one after it adds a single idea.',
  },
  {
    q: 'Do I have to install anything?',
    a: 'No. Lessons and the playground run in your browser, on a phone or a computer. A command line tool is there if you want one later.',
  },
  {
    q: 'Can I type without a Malayalam keyboard?',
    a: 'Yes. Every keyword also has a Manglish spelling, and the editor suggests the Malayalam word as you type.',
  },
  {
    q: 'Will it help me with other languages?',
    a: 'Yes. Your program becomes JavaScript, and the playground shows you both, so you can see how the same idea looks in each.',
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Fills the screen below the 4rem header */}
        <section className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col bg-sky">
          <Sky />
          <div className="mx-auto my-auto max-w-6xl px-4 pb-4 pt-10 text-center sm:px-6 sm:pt-12">
            <h1 lang="ml" className="painted text-[2.75rem] !leading-[1.25] sm:text-7xl">
              മലയാളത്തിൽ കോഡ് എഴുതാം
            </h1>
            <p className="mx-auto mt-5 max-w-[54ch] text-balance text-xl leading-relaxed">
              MalayalamLang is a small programming language with Malayalam keywords. Learn to
              program in the language you think in, right in your browser.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/learn" className="button button-bus h-12 px-6 text-lg">
                Start learning
              </Link>
              <Link href="/play" className="button button-plain h-12 px-6 text-lg">
                Open the playground
              </Link>
            </div>
          </div>
          <BusScene words={BUS_WORDS} />
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <h2 className="painted max-w-[18ch] text-4xl sm:text-5xl">One program, three ways to read it</h2>
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-soft">
            Write with Malayalam keywords, or with their Manglish spellings if you have no Malayalam
            keyboard. Either way it becomes JavaScript, and prints the same tickets.
          </p>
          <div className="mt-9">
            <ProgramViews />
          </div>
        </section>

        <section className="bg-[#12302a] text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
            <h2 className="painted text-4xl sm:text-5xl">Learn by playing</h2>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-white/80">
              This program is driving that bus. Write your own, pick everyone up, and get them to the
              last stop.
            </p>
            <div className="mt-9">
              <DriveDemo />
            </div>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {GAMES.map((game) => (
                <li key={game.href}>
                  <Link
                    href={game.href}
                    className="flex h-full min-h-[92px] overflow-hidden rounded text-[#12302a] outline-white transition-transform hover:-translate-y-1"
                    style={{ backgroundColor: game.paper }}
                  >
                    <span className="w-6 shrink-0 border-r-2 border-dashed border-[#12302a]/40" />
                    <span className="self-center px-4 py-4">
                      <span className="painted block text-xl">{game.title}</span>
                      <span className="mt-1 block">{game.text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-[#ffc629] text-[#12302a]">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="painted text-4xl sm:text-5xl">Ten stops from hello to FizzBuzz</h2>
                <p className="mt-3 max-w-[52ch] text-lg leading-relaxed">
                  Each stop teaches one idea and ends with a small program to fix. Your progress is
                  kept in this browser, so there is no account to make.
                </p>
              </div>
              <Link href="/learn" className="button h-12 bg-[#12302a] px-6 text-lg text-white hover:bg-[#1c463d]">
                Board at the first stop
              </Link>
            </div>
            {/* On wide screens the route runs right, turns, and comes back. */}
            <ol className="relative mt-12 sm:grid sm:auto-rows-fr sm:grid-cols-5">
              <li aria-hidden="true" className="absolute right-0 top-[13px] hidden h-[calc(50%+6px)] w-10 rounded-r-[40px] border-[6px] border-l-0 border-[#c8231f] sm:block" />
              <li aria-hidden="true" className="absolute left-[8%] top-[-4px] z-10 hidden sm:block">
                <svg viewBox="-34 -20 68 40" className="h-10"><BusFromAbove moving={false} /></svg>
              </li>
              {LESSONS.map((lesson, i) => (
                <li key={lesson.id} className={`group relative pb-6 pl-12 sm:pb-9 sm:pl-0 sm:pr-4 sm:pt-12 ${ROUTE_COLUMNS[i]}`}>
                  <span className={`absolute bottom-0 left-[13px] top-0 w-1.5 bg-[#c8231f] group-last:hidden sm:bottom-auto sm:left-0 sm:top-[13px] sm:h-1.5 sm:w-auto sm:group-last:block ${i === 4 || i === 5 ? 'sm:right-10' : 'sm:right-0'}`} />
                  <span className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border-[5px] border-[#c8231f] bg-white text-sm font-extrabold">
                    {i + 1}
                  </span>
                  <Link href={`/learn#${lesson.id}`} className="block rounded hover:underline">
                    <span lang="ml" className="block text-xl font-bold leading-tight">{lesson.ml}</span>
                    <span>{lesson.en}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-9 px-4 pt-20 sm:px-6 sm:pt-24 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <h2 className="painted text-4xl sm:text-5xl">Mistakes explained in Malayalam</h2>
            <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-soft">
              You are told what went wrong, where it is, and how to fix it, in Malayalam and
              English. Try it: this word is missing a letter.
            </p>
          </div>
          <MistakeDemo />
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          {/* A painted route board, like the one in a bus stand */}
          <div className="rounded-lg bg-[#12302a] p-1.5 text-white">
            <div className="rounded border-2 border-[#ffc629] px-5 py-8 sm:px-10 sm:py-10">
              <h2 className="painted text-4xl sm:text-5xl">The whole language, on one board</h2>
              <div className="mt-6 columns-1 gap-14 md:columns-2">
                {KEYWORDS.map((k) => (
                  <div key={k.js} className="grid break-inside-avoid grid-cols-[1.3fr_1fr] items-baseline gap-x-3 border-b border-white/15 py-2.5 sm:grid-cols-[1.3fr_1fr_1.3fr]">
                    <span lang="ml" className="text-xl font-bold text-[#ffc629]">{k.ml}</span>
                    <span className="font-mono">{k.manglish}</span>
                    <span className="col-span-2 text-white/75 sm:col-span-1">{MEANINGS[k.js]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-20 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <h2 className="painted text-4xl sm:text-5xl">Before you board</h2>
          <dl className="divide-y border-y">
            {QUESTIONS.map(({ q, a }) => (
              <div key={q} className="py-5">
                <dt className="text-xl font-bold">{q}</dt>
                <dd className="mt-1.5 max-w-[62ch] text-lg leading-relaxed text-soft">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2">
            <Install
              title="Run it on your computer"
              text="Install the command line tool, then run any .ml file."
              command={'npm install -g @malayalamlang/cli\nmalayalam run hello.ml'}
            />
            <Install
              title="Write it in VS Code"
              text="The extension colours your code as you type."
              command="code --install-extension MalayalamLang.malayalam-language"
            />
          </div>
        </section>

        <section className="relative isolate bg-sky pt-16 text-center sm:pt-20">
          <Sky />
          <h2 lang="ml" className="painted px-4 text-5xl !leading-tight sm:text-6xl">കയറിക്കോളൂ!</h2>
          <p className="mt-3 px-4 text-xl">Hop on. The first stop takes about a minute.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 px-4">
            <Link href="/learn" className="button button-bus h-12 px-6 text-lg">Start learning</Link>
            <Link href="/games" className="button button-plain h-12 px-6 text-lg">Play a game</Link>
          </div>
          <BusStop />
        </section>
      </main>

      <footer className="bg-road text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-7 gap-y-3 px-4 py-8 sm:px-6">
          <div className="mr-auto flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={44} height={44} />
            <p>
              <span className="painted block text-xl">MalayalamLang</span>
              Free and open source
            </p>
          </div>
          {FOOTER_LINKS.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="rounded py-1 underline-offset-4 outline-white hover:underline">
              {link.label}
            </a>
          ))}
        </div>
      </footer>
    </>
  );
}

function Install({ title, text, command }: Readonly<{ title: string; text: string; command: string }>) {
  return (
    <div className="min-w-0">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-lg text-soft">{text}</p>
      <Command text={command} />
    </div>
  );
}
