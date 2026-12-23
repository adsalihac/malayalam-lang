import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { LineBus } from '@/components/art/LineBus';
import { LogoMark } from '@/components/art/Logo';
import { Cloud, Flower, House, Palm } from '@/components/art/Scenery';

const REPO = 'https://github.com/adsalihac/malayalam-lang';

const GROUPS = [
  {
    title: 'Learn',
    links: [
      { href: '/learn#print', label: 'First stop' },
      { href: '/#stops', label: 'All 14 stops' },
      { href: '/play', label: 'Playground' },
      { href: '/draw', label: 'Draw with code' },
      { href: '/guide', label: 'Syntax guide' },
      { href: '/pass', label: 'Your pass' },
    ],
  },
  {
    title: 'Play',
    links: [
      { href: '/games/drive', label: 'Drive the bus' },
      { href: '/games/order', label: 'Put the lines in order' },
      { href: '/games/guess', label: 'What will it show?' },
      { href: '/games/breakdown', label: 'Breakdown' },
      { href: '/games/words', label: 'Match the words' },
    ],
  },
  {
    title: 'Project',
    links: [
      { href: REPO, label: 'GitHub' },
      { href: `${REPO}/blob/main/CONTRIBUTING.md`, label: 'Contribute' },
      { href: `${REPO}/blob/main/LICENSE`, label: 'License' },
      { href: 'https://buymeacoffee.com/adsalihac', label: 'Buy me a coffee' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div aria-hidden="true" className="relative h-[250px] overflow-hidden bg-sky">
        <div className="stars absolute inset-0" />
        <svg viewBox="0 -40 1440 250" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
          {/* The sun by day, the moon by night */}
          <circle cx="1180" cy="6" r="30" className="fill-sun dark-theme:fill-[#ffe9a8]" />
          <Cloud x={1150} y={8} scale={0.72} />
          <Cloud x={540} y={-22} scale={0.6} />
          <Cloud x={130} y={-4} scale={0.5} />
          <path d="M0 110C160 40 300 60 460 106C640 50 800 60 960 104C1120 50 1300 50 1440 96V210H0Z" className="fill-hill-far" />
          <path d="M0 146C220 100 420 112 640 146C860 104 1160 106 1440 140V210H0Z" className="fill-hill-near" />
          <House x={930} y={166} scale={0.9} />
          <House x={200} y={166} scale={0.8} />
          <Palm x={300} y={168} scale={0.6} />
          <Palm x={356} y={168} scale={0.46} lean={-20} />
          <Palm x={1040} y={168} scale={0.62} />
          <Palm x={1240} y={168} scale={0.58} />
          <Palm x={1300} y={168} scale={0.44} lean={-20} />
          <Palm x={70} y={168} scale={0.56} />
          <Flower x={1130} y={162} colour="#f08cab" />
          <Flower x={430} y={160} colour="#f08cab" />
          <rect y="166" width="1440" height="44" className="fill-road" />
        </svg>
        {/* Drives past again and again; stands in the middle when motion is off. */}
        <LineBus className="bus-pass absolute bottom-3.5 left-1/2 w-[300px] -translate-x-1/2" />
      </div>
      <div className="bg-road text-white">
        <div className="page flex flex-wrap gap-x-14 gap-y-10 pb-10 pt-11">
          <div className="flex flex-[2_1_280px] flex-col items-start gap-3.5">
            <Link href="/" className="dark flex items-center gap-3 rounded text-[28px] outline-white">
              <LogoMark className="h-[52px] w-[52px]" />
              <span className="painted">MalayalamLang</span>
            </Link>
            <p className="max-w-[34ch] text-balance text-lg leading-relaxed text-white/80">
              A small programming language with Malayalam keywords. Free and open source.
            </p>
          </div>
          {GROUPS.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="flex-[1_1_140px]">
              <h2 className="mb-1 text-lg font-extrabold text-sun">{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-2 text-[17px] underline-offset-4 outline-white hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="page">
          <div className="flex flex-wrap items-center justify-end border-t-2 border-dashed border-white/30 pb-5 pt-3.5 text-[17px]">
            <a href="#top" className="flex min-h-[44px] items-center gap-2 font-bold underline-offset-4 outline-white hover:underline">
              Back to top <ArrowUp className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
