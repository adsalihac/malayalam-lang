'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LineBus } from '@/components/art/LineBus';
import { Shelter } from '@/components/art/BusStand';
import { Cloud, Palm } from '@/components/art/Scenery';

/** The whole first screen: a line of code, and the bus it paints a word on. */
export function Hero() {
  const [sign, setSign] = useState('മലയാളം');

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem-var(--tabs))] flex-col overflow-hidden bg-sky md:min-h-[calc(100svh-68px)]">
      <div className="stars absolute inset-0 -z-10" />
      <svg aria-hidden="true" viewBox="0 0 1440 440" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 -z-10 h-[440px] w-full">
        <circle cx="1230" cy="137" r="54" className="fill-sun dark-theme:fill-[#ffe9a8]" />
        <Cloud x={120} y={102} scale={1.3} />
        <Cloud x={1230} y={157} scale={1.1} />
        <Cloud x={230} y={262} scale={0.8} />
      </svg>

      <div className="page my-auto flex flex-col items-center gap-5 pb-16 pt-7 text-center">
        <h1 lang="ml" className="painted text-balance text-[clamp(2.9rem,7vw,6.25rem)] !leading-[1.18] [@media(max-height:800px)]:text-[clamp(2.9rem,5.4vw,4.75rem)]">
          മലയാളത്തിൽ കോഡ് എഴുതാം
        </h1>
        <p className="max-w-[44ch] text-balance text-xl leading-relaxed">
          A small programming language with Malayalam keywords. Paint a word on the bus:
        </p>
        <div className="board flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl bg-board p-2.5 font-mono text-xl text-[#eaf3ee]">
          <label htmlFor="sign" className="pl-2 sm:pl-3">
            <span className="tok-keyword">കാണിക്കുക</span>(
          </label>
          <input
            id="sign"
            lang="ml"
            maxLength={12}
            autoComplete="off"
            value={sign}
            onChange={(event) => setSign(event.target.value)}
            className="tok-string h-12 w-[150px] rounded bg-white/15 px-3.5 sm:w-[210px]"
          />
          <span>)</span>
          <Link href="/learn" className="button button-bus w-full font-sans sm:w-auto">
            Start learning <ArrowRight className="h-[18px] w-[18px]" />
          </Link>
        </div>
      </div>

      <div className="relative px-2.5 pb-[18px] sm:px-6" aria-hidden="true">
        <svg viewBox="0 0 1440 306" preserveAspectRatio="none" className="absolute inset-x-0 bottom-9 -z-10 h-[84%] w-full sm:bottom-14">
          <path d="M0 122C130 20 250 40 400 116C560 10 720 0 900 96C1060 20 1260 10 1440 92V306H0Z" className="fill-hill-far" />
          <path d="M0 196C190 110 330 140 520 206C700 130 880 140 1010 196C1180 130 1320 140 1440 186V306H0Z" className="fill-hill-near" />
        </svg>
        <svg viewBox="0 0 330 306" className="absolute bottom-9 left-0 -z-10 h-[150%] sm:bottom-14 sm:h-full">
          <Palm x={196} y={306} height={232} lean={-10} />
          <g transform="translate(8 306) scale(.72)" className="hidden lg:block">
            <Shelter />
          </g>
        </svg>
        <svg viewBox="0 0 330 306" className="absolute bottom-9 right-0 -z-10 h-[150%] overflow-visible sm:bottom-14 sm:h-full">
          <Palm x={150} y={306} height={166} lean={14} />
          <Palm x={262} y={306} height={240} lean={-22} />
        </svg>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-9 bg-road sm:h-[58px]" />
        {/* Sized by the screen height too, so the whole bus is in view with the heading. */}
        <LineBus sign={sign} kili className="bus-arrive mx-auto block w-full max-w-[clamp(30rem,calc((100svh-34rem)*3.2),60rem)]" />
      </div>
    </section>
  );
}
