'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Lock, Share } from 'lucide-react';
import { KiliPicture } from '@/components/art/Crew';
import { LineBus } from '@/components/art/LineBus';
import { RankPicture } from '@/components/art/Ranks';
import { Cloud, Flower, House, Palm } from '@/components/art/Scenery';
import { StickerDisc } from '@/components/art/Stickers';
import { SiteFooter } from '@/components/SiteFooter';
import { usePass } from '@/hooks/usePass';
import { DRIVE_LEVELS } from '@/lib/games/drive';
import { LESSONS } from '@/lib/lessons';
import {
  dayOf, earned, FARES, paintBus, PAINTS, rankOf, rankProgress, RANKS, STICKERS, streak, totalStars, tripFor, wallet,
  type PassState,
} from '@/lib/pass';
import { shareTicket } from '@/lib/shareTicket';
import { cn } from '@/lib/utils';

const EMPTY: PassState = {
  lessons: [], roads: [], puzzles: [], guesses: [], words: [], repairs: [], stars: {},
  noHint: false, loop: false, runs: 0, trips: [], owned: ['red'], paint: 'red',
};
const PAPER = ['bg-paper-yellow', 'bg-paper-pink', 'bg-paper-green', 'bg-paper-blue'];
/** How wide each rank's picture is on the rank road, so they stand about as tall as each other. */
const RANK_WIDTH = { passenger: 'w-[50%] sm:w-[24%]', conductor: 'w-[58%] sm:w-[32%]', driver: 'w-[60%] sm:w-[30%]', owner: 'w-[68%] sm:w-[34%]' };

export default function PassPage() {
  const state = usePass() ?? EMPTY;
  const fares = earned(state);
  const { rank, next, index } = rankOf(fares);
  const [today, setToday] = useState<string>();
  useEffect(() => setToday(dayOf(new Date())), []);

  return (
    <>
      <main>
        <Banner state={state} />

        <section aria-label="Ranks" className="relative overflow-hidden bg-sky">
          <div className="stars absolute inset-0" />
          <svg aria-hidden="true" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
            <circle cx="1250" cy="74" r="36" className="fill-sun dark-theme:fill-[#ffe9a8]" />
            <Cloud x={90} y={34} scale={0.9} />
            <Cloud x={640} y={14} scale={0.7} />
            <Cloud x={1220} y={84} scale={0.8} />
            <path d="M0 170C160 100 300 120 460 166C640 110 800 120 960 164C1120 110 1300 110 1440 156V300H0Z" className="fill-hill-far" />
            <path d="M0 216C220 170 420 182 640 216C860 174 1160 176 1440 210V300H0Z" className="fill-hill-near" />
            <Palm x={330} y={300} scale={0.9} />
            <House x={700} y={300} scale={0.85} />
            <Palm x={1010} y={300} scale={0.8} lean={-20} />
            <Palm x={1400} y={300} scale={1} lean={-24} />
            <Flower x={60} y={296} colour="#f08cab" />
            <Flower x={880} y={296} colour="#f08cab" />
          </svg>
          <ol className="relative flex h-[190px] items-end sm:h-[300px]">
            {RANKS.map((r, i) => (
              <li key={r.id} aria-current={i === index ? 'step' : undefined} className="flex flex-1 flex-col items-center gap-1.5">
                <span className={cn('painted rounded-md px-2 py-1 text-[17px] text-white sm:px-3 sm:py-1.5 sm:text-xl', i === index ? 'bg-bus' : 'bg-paint', i > index && 'opacity-80')}>
                  {r.name}
                </span>
                <RankPicture rank={r.id} className={cn('block max-w-[150px]', RANK_WIDTH[r.id], i > index && 'opacity-70 grayscale-[.7]')} />
              </li>
            ))}
          </ol>
        </section>
        <div aria-hidden="true" className="relative h-[64px] overflow-hidden bg-road sm:h-[92px]">
          <div className="absolute inset-x-0 top-1/2 border-t-4 border-dashed border-sun/70" />
          {/* The bus stands where your fares have got you to, between one rank and the next. */}
          <LineBus
            className="absolute bottom-2.5 w-[150px] -translate-x-1/2 sm:bottom-3.5 sm:w-[230px]"
            style={{ left: `${12.5 + rankProgress(fares) * 75}%` }}
          />
        </div>
        <ol aria-label="Fares needed for each rank" className="flex bg-paint py-2 text-center text-[17px] font-bold text-white">
          {RANKS.map((r) => <li key={r.id} className="flex-1 tabular-nums">{r.from ? `₹${r.from.toLocaleString('en-IN')}` : 'Start'}</li>)}
        </ol>

        <DailyTrip state={state} today={today} />

        <section>
          <div className="page flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-4 pt-10">
            <h2 className="heading">Sticker book</h2>
            <p className="text-lg text-soft">
              {STICKERS.filter((s) => s.earned(state)).length} of {STICKERS.length} found.
            </p>
          </div>
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {STICKERS.map((sticker, i) => {
              const has = sticker.earned(state);
              return (
                <li key={sticker.id} className={cn('flex flex-col items-center gap-1 px-3 pb-6 pt-7 text-center', has ? `${PAPER[(i + Math.floor(i / 4)) % 4]} text-paint` : 'bg-sunken')}>
                  <StickerDisc id={sticker.id} earned={has} className="mb-3 w-[96px] sm:w-[136px]" />
                  <h3 className="painted text-xl sm:text-[22px]">{sticker.name}</h3>
                  <p className={cn('text-[17px] leading-snug', !has && 'text-soft')}>
                    {sticker.goal}
                    <span className="sr-only">{has ? '. Earned' : '. Not earned yet'}</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <PaintShop state={state} />

        <section className="bg-paint text-white">
          <div className="page grid gap-x-10 gap-y-2 py-8 text-lg sm:grid-cols-[auto_1fr] sm:items-baseline">
            <h2 className="painted text-[26px]">How fares are earned</h2>
            <p className="leading-relaxed text-white/85">
              ₹{FARES.lesson} for each stop you finish, ₹10 for each passenger you pick up, ₹{FARES.star} for each star, ₹{FARES.puzzle} for each
              puzzle or round, and ₹{FARES.trip} for a daily trip. {next ? `${rank.name}s become ${next.name}s at ₹${next.from}.` : 'You hold the top rank.'}
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Banner({ state }: Readonly<{ state: PassState }>) {
  const fares = earned(state);
  const { rank, next } = rankOf(fares);
  const [shared, setShared] = useState<string>();

  const share = async () => {
    const how = await shareTicket(state);
    setShared(how === 'saved' ? 'Saved to your downloads.' : how === 'failed' ? 'That did not work. Try again.' : undefined);
  };

  return (
    <section className="relative isolate overflow-hidden bg-bus text-white">
      <div className="page flex items-end gap-4 pt-8 sm:gap-8 sm:pt-11">
        <div className="flex min-w-0 flex-1 flex-col items-start pb-8 sm:pb-11">
          <p className="text-lg font-bold text-paper-yellow">Your pass</p>
          <h1 className="painted mt-2 text-[clamp(2.75rem,8vw,6rem)] !leading-none">{rank.name}</h1>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed sm:text-[22px]">
            ₹{wallet(state)} in your wallet.{' '}
            {next ? `Collect ₹${next.from - fares} more in fares and you become a ${next.name}.` : 'You own the bus. There is no higher rank.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/games" className="button bg-sun text-paint [--edge:#8f1510] hover:brightness-95">
              Earn more fares <ArrowRight className="h-[18px] w-[18px]" />
            </Link>
            <button type="button" className="button button-white [--edge:#8f1510]" onClick={share}>
              <Share className="h-[18px] w-[18px]" /> Share my ticket
            </button>
          </div>
          <p role="status" className="mt-2 min-h-[1.75rem] text-lg">{shared}</p>
        </div>

        <dl className="relative z-10 mb-11 hidden w-[270px] shrink-0 rotate-3 bg-paper-pink px-5 pb-5 pt-4 text-paint lg:block">
          <div className="flex justify-between border-b-2 border-dashed border-paint pb-2 text-[15px] font-bold">
            <span lang="ml">മലയാളം ബസ്</span>
            <span>PASS</span>
          </div>
          <dt className="sr-only">Fares collected</dt>
          <dd className="painted py-1 text-[54px] tabular-nums">₹{fares}</dd>
          {[
            ['Stops', `${state.lessons.length} of ${LESSONS.length}`],
            ['Stars', `${totalStars(state)} of ${DRIVE_LEVELS.length * 3}`],
            ['Stickers', `${STICKERS.filter((s) => s.earned(state)).length} of ${STICKERS.length}`],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between text-[17px]">
              <dt>{name}</dt>
              <dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="relative flex w-[110px] shrink-0 items-end self-end sm:w-[190px]">
          {/* Rays, as on the back of a bus */}
          <span aria-hidden="true" className="absolute left-1/2 top-[45%] -z-10 aspect-square w-[340%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[repeating-conic-gradient(#e0483c_0_10deg,transparent_10deg_20deg)]" />
          <RankPicture rank={rank.id} className="block w-full" />
        </div>
      </div>
    </section>
  );
}

const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function DailyTrip({ state, today }: Readonly<{ state: PassState; today?: string }>) {
  if (!today) return <section className="min-h-[220px] bg-sun" />;
  const done = state.trips.indexOf(today) !== -1;
  const row = streak(state.trips, today);
  // Monday to Sunday of this week
  const now = new Date(`${today}T12:00:00`);
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = WEEK.map((letter, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const key = dayOf(day);
    return { letter, key, stamped: state.trips.indexOf(key) !== -1, isToday: key === today };
  });

  return (
    <section className="bg-sun text-paint">
      <div className="page flex flex-wrap items-center gap-x-8 gap-y-5 py-7">
        <div className="relative shrink-0 pr-9 sm:pr-11">
          <KiliPicture className="w-[84px] sm:w-[140px]" />
          <span className="painted absolute right-0 top-1 rotate-6 bg-paper-pink px-2 py-1 text-lg sm:top-3 sm:px-3 sm:py-2 sm:text-2xl">+₹{FARES.trip}</span>
        </div>
        <div className="min-w-0 flex-[1_1_300px]">
          <p className="text-[17px] font-bold">
            Today’s trip{row > 0 && ` · ${row} ${row === 1 ? 'day' : 'days'} in a row`}
          </p>
          <h2 className="painted mt-1 text-[clamp(1.6rem,3.4vw,2.25rem)]">{tripFor(today).title}</h2>
          <p className="mt-1 text-lg">{done ? 'Done for today. A new trip leaves tomorrow.' : 'Seven days in a row earns a sticker.'}</p>
        </div>
        <div className="flex w-full flex-col gap-4 sm:w-auto sm:items-end">
          <ol aria-label="This week" className="flex justify-between gap-1.5 sm:gap-2.5">
            {week.map(({ letter, key, stamped, isToday }) => (
              <li key={key} className="flex flex-col items-center gap-1 text-[15px] font-bold">
                <span
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-full sm:h-[52px] sm:w-[52px]',
                    stamped ? '-rotate-6 bg-bus text-white' : isToday ? 'bg-white shadow-[inset_0_0_0_4px_#10231e]' : 'border-[3px] border-dashed border-paint/50'
                  )}
                >
                  {stamped && <Check className="h-6 w-6" strokeWidth={3.4} aria-hidden="true" />}
                </span>
                <span aria-hidden="true">{letter}</span>
                <span className="sr-only">{stamped ? 'done' : isToday ? 'today' : 'not done'}</span>
              </li>
            ))}
          </ol>
          <Link href="/trip" className={cn('button h-[52px] text-lg', done ? 'button-white' : 'button-bus')}>
            {done ? 'See today’s trip' : 'Start today’s trip'} <ArrowRight className="h-[18px] w-[18px]" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function PaintShop({ state }: Readonly<{ state: PassState }>) {
  const money = wallet(state);
  return (
    <section className="day bg-sky text-paint">
      <div className="page flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-5 pt-10">
        <h2 className="heading">Paint shop</h2>
        <p className="text-lg">Spend fares on a new coat of paint. You have ₹{money}.</p>
      </div>
      <ul className="grid grid-cols-2 lg:grid-cols-4">
        {PAINTS.map((paint) => {
          const on = state.paint === paint.id;
          const owned = state.owned.indexOf(paint.id) !== -1;
          const short = paint.price - money;
          return (
            <li key={paint.id} className={cn('flex flex-col items-center gap-3 px-3 pb-7 pt-6 text-center', on && 'bg-white')}>
              <span className="block w-full max-w-[260px]" style={{ '--bus-paint': paint.colour } as React.CSSProperties}>
                <LineBus className="block w-full" />
              </span>
              <h3 className="painted text-xl sm:text-[22px]">{paint.name}</h3>
              {on ? (
                <p className="flex h-12 items-center gap-2 text-[17px] font-bold">
                  <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" /> On your bus
                </p>
              ) : owned || short <= 0 ? (
                <button type="button" className={cn('button text-[17px]', owned ? 'button-ink' : 'button-bus')} onClick={() => paintBus(paint.id)}>
                  {owned ? 'Use this paint' : `Paint it · ₹${paint.price}`}
                </button>
              ) : (
                <p className="flex min-h-12 items-center gap-2 text-[17px] font-bold">
                  <Lock className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> ₹{paint.price} · ₹{short} more to go
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
