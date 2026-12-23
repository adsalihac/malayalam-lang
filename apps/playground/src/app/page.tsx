import Link from 'next/link';
import { DrawBand } from '@/components/home/DrawBand';
import { ArrowRight } from 'lucide-react';
import { TaggedLuggage } from '@/components/art/Luggage';
import { DriverPicture, KiliPicture } from '@/components/art/Crew';
import { GameTiles } from '@/components/games/GameTiles';
import { BusStand } from '@/components/home/BusStand';
import { Command } from '@/components/home/Command';
import { Hero } from '@/components/home/Hero';
import { ProgramViews } from '@/components/home/ProgramViews';
import { RoadMap } from '@/components/home/RoadMap';
import { Words } from '@/components/home/Words';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

const BAGS = [
  { kind: 'trunk', name: 'സീറ്റ്', value: '42', shown: '42' },
  { kind: 'case', name: 'സ്ഥലം', value: 'ആലുവ', shown: <span className="tok-string">&quot;ആലുവ&quot;</span> },
  { kind: 'sack', name: 'നിരക്ക്', value: '10', shown: '10' },
] as const;

const QUESTIONS = [
  {
    q: 'Do I need to know programming already?',
    a: 'No. The first lesson starts with showing one word on the screen, and each one after it adds a single idea.',
  },
  {
    q: 'Do I have to install anything?',
    a: 'No. Lessons, games and the playground run in your browser, on a phone or a computer. If you want them later, there is a command line tool that runs any .ml file, and a VS Code extension that colours your code as you type.',
    commands: ['npm install -g @malayalamlang/cli\nmalayalam run hello.ml', 'code --install-extension MalayalamLang.malayalam-language'],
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
        <Hero />
        <BusStand />
        <RoadMap />

        <section aria-labelledby="games-title">
          <div className="bg-sun text-paint">
            <div className="page flex items-end gap-x-8">
              <DriverPicture className="hidden w-[150px] shrink-0 pt-6 sm:block" />
              <div className="flex flex-1 flex-wrap items-end justify-between gap-x-10 gap-y-5 py-10 sm:py-12">
                <div>
                  <h2 id="games-title" className="painted text-5xl sm:text-[64px]">Play five games</h2>
                  <p className="mt-3 max-w-[44ch] text-xl leading-relaxed">
                    Steer the bus, fix shuffled programs, guess the output, match words against the clock and mend a broken-down bus.
                  </p>
                </div>
                <Link href="/games" className="button button-ink h-[54px] px-6">
                  See the games <ArrowRight className="h-[18px] w-[18px]" />
                </Link>
              </div>
            </div>
          </div>
          <GameTiles withDrive />
        </section>

        <ProgramViews />
        <DrawBand />

        <section className="bg-[#bfe6f1] text-paint">
          <div className="page flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-9 pt-[72px]">
            <h2 className="heading">A name is a luggage tag</h2>
            <p className="max-w-[36ch] text-xl leading-relaxed">Give a value a name, and you can find it again at any stop.</p>
          </div>
          <ul className="grid gap-y-9 sm:grid-cols-3 sm:gap-y-0">
            {BAGS.map(({ kind, name, value, shown }) => (
              <li key={kind} className="flex flex-col items-center justify-end">
                <div className="w-[min(300px,86%)]">
                  <TaggedLuggage kind={kind} name={name} value={value} />
                </div>
                <p className="board w-full border-t-[14px] border-[#825c35] bg-board px-3 py-5 text-center font-mono text-[22px] text-[#eaf3ee]">
                  {name} = {shown}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <Words />

        <section className="page grid gap-x-16 gap-y-7 pb-10 pt-[88px] lg:grid-cols-[1fr_2fr]">
          <div className="flex items-start justify-between gap-6 lg:flex-col">
            <h2 className="heading">Before you hop on</h2>
            <KiliPicture className="w-20 shrink-0 lg:w-[150px]" />
          </div>
          <div>
            {QUESTIONS.map(({ q, a, commands }, i) => (
              <details key={q} open={i === 0} className="border-t-2">
                <summary className="cursor-pointer rounded py-5 text-xl font-bold">{q}</summary>
                <div className="max-w-[62ch] pb-6 text-lg leading-relaxed text-soft">
                  <p>{a}</p>
                  {commands?.map((text) => <Command key={text} text={text} />)}
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
