'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BusFront } from '@/components/art/BusStand';
import { useProgress } from '@/hooks/useProgress';
import { DRIVE_LEVELS } from '@/lib/games/drive';
import { LESSONS } from '@/lib/lessons';

/** Lessons, games and the playground, as three buses waiting to leave. */
export function BusStand() {
  const [lessons] = useProgress('done');
  const [roads] = useProgress('drive');

  const bays = [
    {
      href: '/learn',
      title: 'Lessons',
      note: lessons.length < LESSONS.length ? `Next stop: ${lessons.length + 1} of ${LESSONS.length}` : 'All ten stops done',
      bus: { colour: '#c8231f', shade: '#8d1410', sign: 'പഠിക്കാം', load: 'trunk' },
    },
    {
      href: '/games',
      title: 'Games',
      note: roads.length < DRIVE_LEVELS.length ? `On road ${roads.length + 1} of ${DRIVE_LEVELS.length}` : 'Every road driven',
      bus: { colour: '#1b7143', shade: '#125230', sign: 'കളിക്കാം', load: 'case' },
    },
    {
      href: '/play',
      title: 'Playground',
      note: 'Write anything you like',
      bus: { colour: '#2a7f99', shade: '#1c5b6e', sign: 'എഴുതാം', load: 'basket' },
    },
  ] as const;

  return (
    <section className="bg-cream text-paint">
      <div className="page flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-8 pt-16">
        <h2 lang="ml" className="heading">ബസ് സ്റ്റാൻഡ്</h2>
        <p className="max-w-[34ch] text-xl leading-relaxed">Three buses are waiting. Pick the one you want to ride.</p>
      </div>
      <ul className="flex">
        {bays.map(({ href, title, note, bus }, i) => (
          <li key={href} className="min-w-0 flex-1">
            <Link href={href} className="group flex h-full flex-col text-white focus-visible:-outline-offset-4 focus-visible:outline-white">
              <span className="painted bg-bus py-2.5 text-center text-2xl" aria-hidden="true">{i + 1}</span>
              <span className="bg-[linear-gradient(#d8c9a0_0_0)] bg-[length:100%_46px] bg-bottom bg-no-repeat px-1.5 pt-5 sm:px-6">
                <span className="mx-auto block max-w-[280px] group-hover:animate-[bus-idle_.18s_ease-in-out_infinite_alternate]">
                  <BusFront {...bus} />
                </span>
              </span>
              <span className="flex flex-1 flex-col items-center gap-0.5 bg-road px-1.5 pb-6 pt-4 text-center">
                <span className="painted flex items-center gap-2 text-[clamp(1.2rem,2.2vw,1.875rem)] !leading-tight group-hover:underline">
                  {title}
                  <ArrowRight className="hidden h-6 w-6 text-sun transition-transform group-hover:translate-x-1 sm:block" strokeWidth={2.8} aria-hidden="true" />
                </span>
                <span className="text-[clamp(0.94rem,1.3vw,1.125rem)] leading-snug text-white/80">{note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
