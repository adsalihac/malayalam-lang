'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Lightbulb, RotateCcw } from 'lucide-react';
import { KiliPicture } from '@/components/art/Crew';
import { BusStopScene } from '@/components/BusStopScene';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { OutputLines } from '@/components/Output';
import { ProblemCard } from '@/components/ProblemCard';
import { RunButton } from '@/components/RunButton';
import { Verdict } from '@/components/Verdict';
import { usePass } from '@/hooks/usePass';
import { useProgram } from '@/hooks/useProgram';
import { dayOf, FARES, finishTrip, noteRun, streak, tripFor, tripPasses, type Trip } from '@/lib/pass';
import { conceptsUsed } from '@/lib/program';
import { replaceWord } from '@/lib/replaceWord';
import { storage } from '@/lib/storage';

export default function TripPage() {
  // The date is the visitor's own, so it is only known in the browser.
  const [today, setToday] = useState<string>();
  useEffect(() => setToday(dayOf(new Date())), []);
  return today ? <TripView key={today} today={today} trip={tripFor(today)} /> : null;
}

function TripView({ today, trip }: Readonly<{ today: string; trip: Trip }>) {
  const saveKey = `trip:${today}`;
  const program = useProgram(storage.get(saveKey) ?? trip.starter);
  const { code, setCode, run, stop, clear, status, lines, problem } = program;
  const [result, setResult] = useState<'passed' | 'not-yet'>();
  const [hinting, setHinting] = useState(false);
  const editor = useRef<EditorHandle>();
  const pass = usePass();
  const row = pass ? streak(pass.trips, today) : 0;
  const doneBefore = pass !== undefined && pass.trips.indexOf(today) !== -1;

  const edit = (value: string) => {
    setCode(value);
    storage.set(saveKey, value);
  };

  const start = async () => {
    setResult(undefined);
    setHinting(false);
    const ran = await run();
    if (!ran || ran.result.problem || ran.result.stopped) return;
    const passed = tripPasses(trip, ran.result.lines.map((l) => l.text));
    setResult(passed ? 'passed' : 'not-yet');
    if (!passed) return;
    finishTrip(today);
    noteRun(conceptsUsed(ran.compiled), 'trip');
  };

  return (
    <main className="grid min-h-0 min-w-0 flex-1 lg:grid-cols-[4fr_5fr]">
      <article className="flex min-w-0 flex-col bg-surface lg:overflow-y-auto [&>*]:shrink-0">
        <div className="flex items-end gap-4 bg-sun px-5 pt-6 text-paint lg:px-9">
          <div className="min-w-0 flex-1 pb-6">
            <p className="text-[17px] font-bold">
              Today’s trip{row > 0 && ` · ${row} ${row === 1 ? 'day' : 'days'} in a row`}
            </p>
            <h1 className="painted mt-1 text-[clamp(2rem,3.6vw,3rem)]">{trip.title}</h1>
            <p className="mt-2 max-w-[60ch] text-lg leading-relaxed sm:text-xl">{trip.task}</p>
          </div>
          <div className="relative shrink-0 pb-3 pr-8">
            <KiliPicture className="w-[76px] sm:w-[110px]" />
            <span className="painted absolute right-0 top-0 rotate-6 bg-paper-pink px-2 py-1 text-lg">+₹{FARES.trip}</span>
          </div>
        </div>
        <div className="px-5 py-5 lg:px-9">
          <h2 className="text-[17px] font-bold text-soft">It should show</h2>
          <ol lang="ml" className="mt-1 font-mono text-xl leading-8">
            {trip.expected.map((line, i) => <li key={i}>{line}</li>)}
          </ol>
          {doneBefore && result !== 'passed' && (
            <p className="mt-4 text-lg">
              You have done today’s trip. A new one leaves tomorrow; this one stays open if you want another go.
            </p>
          )}
        </div>
        <BusStopScene sign="ഇന്ന്" className="mt-auto h-[160px] lg:h-auto lg:min-h-[200px] lg:flex-1" />
      </article>

      <div className="board flex min-h-0 min-w-0 flex-col bg-board text-[#eaf3ee]">
        <div className="flex justify-end px-3 py-3 sm:px-5">
          <button type="button" className="icon-button px-2.5 font-semibold" aria-pressed={hinting} onClick={() => setHinting(!hinting)}>
            <Lightbulb className="h-[18px] w-[18px]" /> Hint
          </button>
          <button
            type="button"
            className="icon-button px-2.5 font-semibold"
            onClick={() => { clear(); setResult(undefined); setHinting(false); edit(trip.starter); }}
          >
            <RotateCcw className="h-[18px] w-[18px]" /> <span className="sr-only sm:not-sr-only">Start over</span>
          </button>
        </div>
        <div className="h-[300px] lg:h-auto lg:min-h-[120px] lg:flex-1">
          <CodeEditor code={code} onChange={edit} onRun={start} problem={problem} onReady={(handle) => (editor.current = handle)} />
        </div>

        {lines.length > 0 && (
          <div className="max-h-[30dvh] shrink-0 overflow-y-auto border-t border-white/15 px-5 py-4 sm:px-6">
            <h2 className="text-sm font-bold text-white/70">Output</h2>
            <OutputLines lines={lines} className="font-mono text-xl [&_.text-\[\#b81f1a\]]:text-[#ff9d92]" />
          </div>
        )}
        {problem && (
          <ProblemCard
            problem={problem}
            onFix={(from, to) => edit(replaceWord(code, from, to))}
            onGoTo={(line, column) => editor.current?.goTo(line, column)}
          />
        )}
        {hinting && result !== 'passed' && (
          <Verdict
            kind="hint"
            title="Hint"
            action={
              <button type="button" className="button button-quiet" onClick={() => { clear(); setResult(undefined); setHinting(false); edit(trip.solution); }}>
                Show the answer
              </button>
            }
          >
            {trip.hint}
          </Verdict>
        )}
        {result === 'not-yet' && !hinting && (
          <Verdict kind="hint" title="Not yet">The output is not quite what the trip asks for. Compare it with the lines on the left.</Verdict>
        )}
        {result === 'passed' ? (
          <Verdict
            kind="good"
            title={<span lang="ml">ശരിയാണ്!</span>}
            action={
              <Link href="/pass" className="button button-bus h-14 px-6 text-[19px]">
                See your pass <ArrowRight className="h-[18px] w-[18px]" />
              </Link>
            }
          >
            {doneBefore && row > 1 ? `That is ${row} days in a row. ` : ''}Today’s stamp is on your pass. Come back tomorrow for a new trip.
          </Verdict>
        ) : (
          <div className="flex justify-end px-5 pb-6 pt-4">
            <RunButton running={status === 'running'} onRun={start} onStop={stop} />
          </div>
        )}
      </div>
    </main>
  );
}
