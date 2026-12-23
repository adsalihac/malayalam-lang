'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LineBus } from '@/components/art/LineBus';
import { Boat, Flower, House, Palm } from '@/components/art/Scenery';
import { useProgress } from '@/hooks/useProgress';
import { LESSONS } from '@/lib/lessons';

/** One road in three rows; the middle row runs right to left. */
const ROAD = 'M-30 110H1010A76 76 0 0 1 1010 262H250A76 76 0 0 0 250 414H1290';

/** Where each stop is, and how far along the road. */
const STOPS = [
  { x: 130, y: 110, along: 160 },
  { x: 330, y: 110, along: 360 },
  { x: 530, y: 110, along: 560 },
  { x: 730, y: 110, along: 760 },
  { x: 930, y: 110, along: 960 },
  { x: 900, y: 262, along: 1389 },
  { x: 700, y: 262, along: 1589 },
  { x: 500, y: 262, along: 1789 },
  { x: 300, y: 262, along: 1989 },
  { x: 330, y: 414, along: 2358 },
  { x: 520, y: 414, along: 2548 },
  { x: 710, y: 414, along: 2738 },
  { x: 900, y: 414, along: 2928 },
  { x: 1090, y: 414, along: 3118 },
];

/** The lessons along a winding road, with the bus at the next one. */
export function RoadMap() {
  const [done] = useProgress('done');
  const scroller = useRef<HTMLDivElement>(null);
  const next = LESSONS.findIndex((l) => done.indexOf(l.id) === -1);
  const finished = next === -1;
  const at = finished ? LESSONS.length - 1 : next;

  // On a phone only part of the road fits, so show the part with the bus.
  useEffect(() => {
    const box = scroller.current;
    if (box) box.scrollLeft = (STOPS[at].x / 1240) * box.scrollWidth - box.clientWidth / 2;
  }, [at]);

  return (
    <section id="stops" className="bg-[#8fc46c] text-paint">
      <div className="page flex flex-wrap items-center justify-between gap-4 pb-5 pt-16">
        <h2 className="heading">Fourteen stops to your first program</h2>
        <Link href={finished ? '/play' : `/learn#${LESSONS[at].id}`} className="button button-bus">
          {finished ? 'Write your own' : `Go to stop ${at + 1}`} <ArrowRight className="h-[18px] w-[18px]" />
        </Link>
      </div>
      <div ref={scroller} className="overflow-x-auto">
        <svg viewBox="0 -14 1240 494" role="group" aria-label="Route map" className="block w-full min-w-[860px]">
          <path d="M-20 178C80 160 150 200 140 260C130 330 60 350-20 340Z" fill="#43a5b7" />
          <path d="M1130 150C1180 130 1240 150 1270 140V330C1200 350 1130 320 1118 260C1110 220 1110 170 1130 150Z" fill="#43a5b7" />
          <Boat x={66} y={264} scale={0.56} />
          <Boat x={1184} y={246} scale={0.5} />
          <g fill="none">
            <path d={ROAD} stroke="#e8d9a8" strokeWidth="62" />
            <path d={ROAD} stroke="#2c4641" strokeWidth="50" />
            <path d={ROAD} stroke="#fff" strokeWidth="4" strokeDasharray="20 18" opacity=".55" />
            <path d={ROAD} stroke="#ffc629" strokeWidth="7" strokeDasharray={`${STOPS[at].along} 9999`} />
          </g>
          <House x={540} y={216} scale={0.72} />
          <House x={250} y={372} scale={0.5} />
          <House x={872} y={372} scale={0.72} />
          <Palm x={262} y={226} scale={0.42} />
          <Palm x={300} y={230} scale={0.34} lean={-20} />
          <Palm x={790} y={228} scale={0.42} />
          <Palm x={560} y={380} scale={0.42} />
          <Palm x={530} y={384} scale={0.34} lean={-20} />
          <Palm x={830} y={380} scale={0.42} />
          <Palm x={140} y={472} scale={0.42} />
          <Palm x={176} y={474} scale={0.34} lean={-20} />
          <Palm x={1120} y={64} scale={0.3} />
          <Flower x={330} y={212} colour="#f08cab" />
          <Flower x={60} y={440} colour="#fff" />
          <Flower x={110} y={452} colour="#f08cab" />
          <Flower x={500} y={350} colour="#fff" />
          <Flower x={1090} y={60} colour="#f08cab" />
          <Flower x={1150} y={80} colour="#fff" />

          {LESSONS.map((lesson, i) => {
            const { x, y } = STOPS[i];
            const here = i === at;
            const isDone = done.indexOf(lesson.id) !== -1;
            const width = Math.max(110, lesson.town.length * 13 + 30);
            return (
              <Link
                key={lesson.id}
                href={`/learn#${lesson.id}`}
                aria-label={`Stop ${i + 1}, ${lesson.townEn}: ${lesson.en}${isDone ? ', done' : ''}`}
                aria-current={here ? 'step' : undefined}
                className="group outline-offset-4"
              >
                {here ? (
                  // The middle row runs the other way, so the bus is turned round there.
                  <g transform={`translate(${x} ${y - 56})${y === 262 ? ' scale(-1 1)' : ''}`}>
                    <LineBus x={-85} width={170} height={52} sign={y === 262 ? '' : 'മലയാളം'} />
                  </g>
                ) : (
                  <>
                    <circle cx={x} cy={y} r="23" fill={isDone ? '#ffc629' : '#fff'} />
                    <text x={x} y={y + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill="#12302a">{i + 1}</text>
                  </>
                )}
                <g transform={`translate(${x} ${y - (here ? 84 : 50)})`}>
                  <rect x={-width / 2} y="-19" width={width} height="38" rx="10" fill={here ? '#12302a' : '#fff'} />
                  <text y="7" textAnchor="middle" fontSize="20" fontWeight="700" fill={here ? '#fff' : '#12302a'} className="group-hover:underline">{lesson.town}</text>
                </g>
              </Link>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
