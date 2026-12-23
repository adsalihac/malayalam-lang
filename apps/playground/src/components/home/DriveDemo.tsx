'use client';

import { useEffect, useRef, useState } from 'react';
import { DriveBoard } from '@/components/games/DriveBoard';
import { HighlightedCode } from '@/components/HighlightedCode';
import { showcaseLevel, startOf, type DriveStep } from '@/lib/games/drive';
import { cn } from '@/lib/utils';

const LEVEL = showcaseLevel();
const LINES = LEVEL.solution.trim().split('\n');
const TICK = 420;
/** Ticks to rest at the last stop before setting off again. */
const REST = 8;

interface Frame {
  step: DriveStep;
  line: number;
}

/** The level's own answer, played out: along the top, a right turn, then down. */
const FRAMES: Frame[] = (() => {
  const start = startOf(LEVEL);
  const frames: Frame[] = [{ step: start, line: 0 }];
  let { x, y, riders } = start;
  const [first, turn, second] = [1, 3, 5];
  const forward = (dx: number, dy: number, line: number) => {
    x += dx;
    y += dy;
    if (LEVEL.map[y][x] === 'P') riders = riders.concat(`${x},${y}`);
    frames.push({ step: { x, y, turn: dy ? 1 : 0, riders }, line });
  };
  while (x < LEVEL.map[0].length - 1) forward(1, 0, first);
  frames.push({ step: { x, y, turn: 1, riders }, line: turn });
  while (y < LEVEL.map.length - 1) forward(0, 1, second);
  return frames;
})();

/** A program and the bus it drives, moving together while on screen. */
export function DriveDemo() {
  const [tick, setTick] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const last = FRAMES.length - 1;

  useEffect(() => {
    if (!root.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTick(last);
      return undefined;
    }
    let timer: ReturnType<typeof setInterval> | undefined;
    const watcher = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(() => setTick((t) => (t >= last + REST ? 0 : t + 1)), TICK);
    }, { threshold: 0.3 });
    watcher.observe(root.current);
    return () => {
      clearInterval(timer);
      watcher.disconnect();
    };
  }, [last]);

  const { step, line } = FRAMES[Math.min(tick, last)];
  return (
    <div ref={root} className="grid overflow-hidden rounded-lg border-[6px] border-[#ffc629] bg-[#0d2420] lg:grid-cols-[2fr_3fr]">
      <pre className="dark flex flex-col justify-center overflow-x-auto py-6 font-mono text-base leading-9 text-white sm:text-lg sm:leading-10">
        {LINES.map((text, i) => (
          <span key={i} className={cn('block border-l-4 border-transparent px-5 sm:px-7', i === line && tick < last && 'border-[#ffc629] bg-white/10')}>
            <HighlightedCode code={text} />
          </span>
        ))}
      </pre>
      <DriveBoard
        map={LEVEL.map}
        scene={LEVEL.scene}
        step={step}
        stepMs={tick === 0 ? 0 : TICK}
        moving={tick > 0 && tick < last}
        arrived={tick > last}
        className="w-full"
      />
    </div>
  );
}
