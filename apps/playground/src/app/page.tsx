import Link from 'next/link';
import { KEYWORDS } from '@malayalamlang/core';
import { BusScene } from '@/components/Bus';
import { DriveBoard } from '@/components/games/DriveBoard';
import { HighlightedCode } from '@/components/HighlightedCode';
import { ScriptDemo } from '@/components/ScriptDemo';
import { SiteHeader } from '@/components/SiteHeader';
import { MEANINGS } from '@/components/WordList';
import { DRIVE_LEVELS } from '@/lib/games/drive';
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

const PREVIEW_CODE = `ഫങ്ക്ഷൻ സ്വാഗതം(പേര്) {
  കാണിക്കുക("നമസ്കാരം", പേര്)
}

സ്വാഗതം("മീര")
സ്വാഗതം("അർജുൻ")`;
const PREVIEW_OUTPUT = ['നമസ്കാരം മീര', 'നമസ്കാരം അർജുൻ'];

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
        <section>
          <div className="mx-auto max-w-6xl px-4 pb-4 pt-12 text-center sm:px-6 sm:pt-16">
            <h1 lang="ml" className="painted text-[2.75rem] !leading-[1.25] sm:text-7xl">
              മലയാളത്തിൽ കോഡ് എഴുതാം
            </h1>
            <p className="mx-auto mt-5 max-w-[54ch] text-balance text-xl leading-relaxed text-soft">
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

        <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="painted text-4xl">Write it on one side, see it on the other</h2>
              <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-soft">
                The playground has its own page with room to work. It saves as you type, and one link
                shares your whole program.
              </p>
            </div>
            <Link href="/play" className="button button-plain h-12 px-6 text-lg">
              Try it yourself
            </Link>
          </div>
          <div className="mt-8 grid overflow-hidden rounded-lg border bg-surface md:grid-cols-[3fr_2fr]">
            <pre className="overflow-x-auto p-5 font-mono text-base leading-8 sm:p-7 sm:text-lg sm:leading-9">
              <HighlightedCode code={PREVIEW_CODE} />
            </pre>
            <div className="border-t bg-sunken p-5 sm:p-7 md:border-l md:border-t-0">
              <p className="font-bold">Output</p>
              <p lang="ml" className="mt-2 text-xl leading-9">
                {PREVIEW_OUTPUT.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-20 sm:px-6 lg:grid-cols-[3fr_2fr] lg:gap-14">
          <div className="rounded-lg border bg-surface p-5 sm:p-7">
            <pre className="overflow-x-auto font-mono text-base leading-8 sm:text-lg">
              <span className="underline decoration-bus decoration-wavy underline-offset-4">കാണികുക</span>
              (<span className="tok-string">&quot;ഹലോ&quot;</span>)
            </pre>
            <div className="mt-5 rounded-lg border border-bus bg-bus/[0.07] p-4">
              <p lang="ml" className="text-lg font-semibold">‘കാണികുക’ എന്നൊരു പേര് ഇല്ല.</p>
              <p className="mt-1 text-soft">Nothing is named ‘കാണികുക’ yet.</p>
              <p className="mt-3 font-semibold text-bus-text">Change to കാണിക്കുക</p>
            </div>
          </div>
          <div className="order-first lg:order-none">
            <h2 className="painted text-4xl">Mistakes explained in Malayalam</h2>
            <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-soft">
              You are told what went wrong, where it is, and how to fix it, in Malayalam and
              English. A misspelt word is one click to put right.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[2fr_3fr] lg:gap-14">
          <div>
            <h2 className="painted text-4xl">No Malayalam keyboard? Use Manglish.</h2>
            <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-soft">
              Every keyword has two spellings that mean exactly the same thing. Switch a whole
              program between them at any time; your names and text stay as you wrote them.
            </p>
          </div>
          <ScriptDemo />
        </section>

        <section className="bg-[#ffc629] text-[#12302a]">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="painted text-4xl">Ten stops from hello to FizzBuzz</h2>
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

        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-20 sm:px-6 lg:grid-cols-[2fr_3fr] lg:gap-14">
          <div>
            <h2 className="painted text-4xl">Learn by playing</h2>
            <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-soft">
              Write a program that drives a bus to its last stop. Then rebuild shuffled code, guess
              what a program shows, and race the clock to match keywords.
            </p>
            <Link href="/games" className="button button-bus mt-7 h-12 px-6 text-lg">
              Play the games
            </Link>
          </div>
          <DriveBoard
            map={DRIVE_LEVELS[4].map}
            scene={DRIVE_LEVELS[4].scene}
            step={{ x: 4, y: 0, turn: 0, riders: ['3,0'] }}
            className="w-full rounded-lg"
          />
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          {/* A painted route board, like the one in a bus stand */}
          <div className="rounded-lg bg-[#12302a] p-1.5 text-white">
            <div className="rounded border-2 border-[#ffc629] px-5 py-8 sm:px-10 sm:py-10">
              <h2 className="painted text-4xl">The whole language, on one board</h2>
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
          <h2 className="painted text-4xl">Before you board</h2>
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
      <pre className="mt-4 overflow-x-auto rounded-lg bg-sunken p-4 font-mono text-[15px] leading-7">{command}</pre>
    </div>
  );
}
