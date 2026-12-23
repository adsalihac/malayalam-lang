'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { convertScript, KEYWORDS, type Script } from '@malayalamlang/core';
import { BusStopScene } from '@/components/BusStopScene';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { HearButton } from '@/components/HearButton';
import { HighlightedCode } from '@/components/HighlightedCode';
import { Menu, MenuItem } from '@/components/Menu';
import { OutputLines } from '@/components/Output';
import { ProblemCard } from '@/components/ProblemCard';
import { RouteStrip } from '@/components/RouteStrip';
import { RunButton } from '@/components/RunButton';
import { ScriptSwitch } from '@/components/ScriptSwitch';
import { TownSigns } from '@/components/TownSigns';
import { SiteHeader } from '@/components/SiteHeader';
import { TypingToggle } from '@/components/TypingToggle';
import { Verdict } from '@/components/Verdict';
import { WatchRun } from '@/components/WatchRun';
import { useProgram } from '@/hooks/useProgram';
import { useProgress } from '@/hooks/useProgress';
import { noteNoHint, noteRun } from '@/lib/pass';
import { LESSONS, type Lesson } from '@/lib/lessons';
import { conceptsUsed, scriptOf } from '@/lib/program';
import { replaceWord } from '@/lib/replaceWord';
import { storage } from '@/lib/storage';

export default function LearnPage() {
  const [currentId, setCurrentId] = useState<string>();
  const [done, complete] = useProgress('done');

  // Go to the stop in the link, else the first one not finished yet.
  useEffect(() => {
    const open = () => {
      const saved = (storage.get('done') ?? '').split(',');
      const linked = LESSONS.find((l) => `#${l.id}` === window.location.hash);
      const next = LESSONS.find((l) => saved.indexOf(l.id) === -1);
      setCurrentId((linked ?? next ?? LESSONS[0]).id);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  const go = (id: string) => {
    window.history.replaceState(null, '', `#${id}`);
    setCurrentId(id);
  };

  const index = LESSONS.findIndex((l) => l.id === currentId);
  const lesson = LESSONS[index];

  return (
    <div className="flex min-h-[calc(100dvh-var(--tabs))] flex-col lg:h-dvh">
      <SiteHeader className="hidden md:flex" />
      {lesson && <PhoneTop index={index} done={done} onPick={go} />}
      <TownSigns
        className="hidden shrink-0 xl:block"
        towns={LESSONS.map((l) => ({ name: l.town, label: `${l.townEn}: ${l.en}`, done: done.indexOf(l.id) !== -1 }))}
        at={Math.max(0, index)}
        onPick={(i) => go(LESSONS[i].id)}
      />
      <RouteStrip
        className="hidden md:block"
        label="Lessons"
        stops={LESSONS.map((l) => ({ label: `${l.townEn}: ${l.en}`, state: done.indexOf(l.id) === -1 ? undefined : 'done' }))}
        at={Math.max(0, index)}
        onPick={(i) => go(LESSONS[i].id)}
      />
      {lesson && (
        <LessonView
          key={currentId}
          lesson={lesson}
          number={index + 1}
          next={LESSONS[index + 1]}
          onComplete={() => complete(lesson.id)}
          onNext={go}
        />
      )}
    </div>
  );
}

/** On a phone: the way back, and a list of stops in place of the road. */
function PhoneTop({ index, done, onPick }: Readonly<{ index: number; done: string[]; onPick: (id: string) => void }>) {
  return (
    <header className="bg-surface md:hidden">
      <div className="flex h-[58px] items-center gap-1 pl-1.5 pr-2">
        <Link href="/" className="icon-button" aria-label="Home">
          <ArrowLeft className="h-6 w-6" strokeWidth={2.4} />
        </Link>
        <strong lang="ml" className="painted truncate text-2xl">{LESSONS[index].town}</strong>
        <Menu
          align="end"
          trigger={
            <button type="button" className="icon-button ml-auto px-2 text-lg font-bold" aria-label={`Stop ${index + 1} of ${LESSONS.length}. Choose a stop`}>
              {index + 1} / {LESSONS.length} <ChevronDown className="h-[18px] w-[18px]" />
            </button>
          }
        >
          {LESSONS.map((lesson, i) => (
            <MenuItem key={lesson.id} onSelect={() => onPick(lesson.id)}>
              <span className="w-6 text-right font-bold">{i + 1}</span>
              <span className={i === index ? 'font-bold' : undefined}>{lesson.townEn}: {lesson.en}</span>
              {done.indexOf(lesson.id) !== -1 && <Check className="ml-auto h-5 w-5 text-leaf" strokeWidth={3} aria-label="Done" />}
            </MenuItem>
          ))}
        </Menu>
      </div>
      <div className="h-2 bg-sunken">
        <div className="h-full bg-sun transition-[width]" style={{ width: `${((index + 1) / LESSONS.length) * 100}%` }} />
      </div>
    </header>
  );
}

type Result = { passed: true } | { passed: false; hint: string };

function check(lesson: Lesson, output: string[], concepts: string[]): Result {
  const missing = lesson.needs?.find((concept) => concepts.indexOf(concept) === -1);
  if (missing) {
    const word = KEYWORDS.find((k) => k.js === missing);
    return { passed: false, hint: `This stop is about ${word?.ml}. Use it in your program.` };
  }
  if (output.length === lesson.expected.length && output.every((l, i) => l.trim() === lesson.expected[i])) {
    return { passed: true };
  }
  const wrong = lesson.expected.findIndex((line, i) => output[i]?.trim() !== line);
  if (wrong === -1) return { passed: false, hint: `The program should stop after showing ${lesson.expected.length} lines.` };
  return {
    passed: false,
    hint: output[wrong] === undefined
      ? `Line ${wrong + 1} of the output is missing. It should be ${lesson.expected[wrong]}`
      : `Line ${wrong + 1} of the output should be ${lesson.expected[wrong]}, not ${output[wrong]}`,
  };
}

function LessonView({
  lesson,
  number,
  next,
  onComplete,
  onNext,
}: Readonly<{ lesson: Lesson; number: number; next?: Lesson; onComplete: () => void; onNext: (id: string) => void }>) {
  const saveKey = `lesson:${lesson.id}`;
  const program = useProgram(storage.get(saveKey) ?? lesson.starter);
  const { code, setCode, run, stop, clear, status, lines, problem } = program;
  const [result, setResult] = useState<Result>();
  const [hinting, setHinting] = useState(false);
  // Whether the hint has been opened at this stop, for the sticker
  const hinted = useRef(false);
  const [script, setScript] = useState<Script>(() => scriptOf(program.compiled) ?? 'malayalam');
  const editor = useRef<EditorHandle>();
  const [watching, setWatching] = useState(false);
  const [atLine, setAtLine] = useState<number>();

  const edit = (value: string) => {
    setCode(value);
    storage.set(saveKey, value);
  };

  const replace = (value: string) => {
    clear();
    setResult(undefined);
    setHinting(false);
    edit(script === 'manglish' ? convertScript(value, script) : value);
  };

  const switchScript = (to: Script) => {
    try {
      edit(convertScript(code, to));
      setScript(to);
    } catch {
      // The mistake is already on show; the switch works once it is fixed.
    }
  };

  const start = async () => {
    setResult(undefined);
    setHinting(false);
    setWatching(false);
    const ran = await run();
    if (!ran || ran.result.problem || ran.result.stopped) return;
    const outcome = check(lesson, ran.result.lines.map((l) => l.text), conceptsUsed(ran.compiled));
    setResult(outcome);
    if (!outcome.passed) return;
    onComplete();
    noteRun(conceptsUsed(ran.compiled), 'lesson');
    if (!hinted.current) noteNoHint();
  };

  const passed = result?.passed;
  const words = KEYWORDS.filter((k) => (lesson.needs ?? (lesson.id === 'print' ? ['print'] : [])).indexOf(k.js) !== -1);

  return (
    <main className="grid min-h-0 min-w-0 flex-1 lg:grid-cols-[4fr_5fr]">
      <article className="flex min-w-0 flex-col bg-surface lg:overflow-y-auto [&>*]:shrink-0">
        <div className="px-5 py-6 lg:px-9">
          <p className="text-[17px] font-bold text-soft">Stop {number} of {LESSONS.length} · {lesson.en}</p>
          <h1 className="mt-1">
            <span lang="ml" className="painted block text-[clamp(2.25rem,4vw,3.5rem)] !leading-tight">{lesson.town}</span>
            <span className="sr-only">{lesson.townEn}</span>
          </h1>
          <p className="mt-2 max-w-[60ch] text-lg leading-relaxed sm:text-xl">{lesson.story}</p>
        </div>
        <div className="bg-paper-blue px-5 py-4 text-paint lg:px-9">
          {words.length > 0 && (
            <ul aria-label={lesson.practice ? 'Words used at this stop' : 'New words at this stop'} className="mb-3 flex flex-wrap gap-3">
              {words.map((word) => (
                <li key={word.js} className="flex items-center gap-3 bg-white py-1 pl-3 pr-1 ring-2 ring-paint">
                  <strong lang="ml" className="painted text-[22px]">{word.ml}</strong>
                  <span className="text-[17px]">{word.manglish}</span>
                  <HearButton word={word.ml} manglish={word.manglish} />
                </li>
              ))}
            </ul>
          )}
          <p className="max-w-[60ch] text-lg leading-relaxed">{lesson.explain}</p>
        </div>
        <pre className="overflow-x-auto bg-sunken px-5 py-3 font-mono text-lg leading-8 lg:px-9">
          <HighlightedCode code={lesson.sample} />
        </pre>
        <div className="bg-sun px-5 py-5 text-paint lg:px-9">
          <h2 className="painted text-[28px]">{lesson.title}</h2>
          <p className="mt-1 max-w-[60ch] text-lg leading-relaxed sm:text-[19px]">{lesson.task}</p>
        </div>
        <BusStopScene sign={lesson.sign} festival={lesson.id === 'while'} className="h-[160px] lg:h-auto lg:min-h-[200px] lg:flex-1" />
      </article>

      <div className="board flex min-h-0 min-w-0 flex-col bg-board text-[#eaf3ee]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-5">
          <ScriptSwitch value={script} onChange={switchScript} />
          <div className="flex">
            <TypingToggle />
            <button type="button" className="icon-button px-2.5 font-semibold" aria-pressed={watching} onClick={() => setWatching(!watching)}>
              <Eye className="h-[18px] w-[18px]" /> <span className="sr-only sm:not-sr-only">Watch it run</span>
            </button>
            <button type="button" className="icon-button px-2.5 font-semibold" aria-pressed={hinting} onClick={() => { hinted.current = true; setHinting(!hinting); }}>
              <Lightbulb className="h-[18px] w-[18px]" /> Hint
            </button>
            <button type="button" className="icon-button px-2.5 font-semibold" onClick={() => replace(lesson.starter)}>
              <RotateCcw className="h-[18px] w-[18px]" /> <span className="sr-only sm:not-sr-only">Start over</span>
            </button>
          </div>
        </div>
        <div className="h-[300px] lg:h-auto lg:min-h-[120px] lg:flex-1">
          <CodeEditor
            code={code}
            onChange={edit}
            onRun={start}
            problem={problem}
            atLine={watching ? atLine : undefined}
            onReady={(handle) => (editor.current = handle)}
          />
        </div>

        {watching && <WatchRun compact code={code} onLine={setAtLine} className="shrink-0" />}
        {!watching && lines.length > 0 && (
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
        {hinting && !passed && (
          <Verdict
            kind="hint"
            title="Hint"
            action={<button type="button" className="button button-quiet" onClick={() => replace(lesson.solution)}>Show the answer</button>}
          >
            {lesson.hint}
          </Verdict>
        )}
        {result && !result.passed && !hinting && <Verdict kind="hint" title="Not yet">{result.hint}</Verdict>}
        {passed ? (
          <Verdict
            kind="good"
            title={<span lang="ml">ശരിയാണ്!</span>}
            action={
              <>
                <button type="button" className="button button-quiet" onClick={() => { clear(); setResult(undefined); }}>
                  <RotateCcw className="h-[18px] w-[18px]" /> Again
                </button>
                {next ? (
                  <button type="button" className="button button-bus h-14 px-6 text-[19px]" onClick={() => onNext(next.id)}>
                    Next stop <ArrowRight className="h-[18px] w-[18px]" />
                  </button>
                ) : (
                  <Link href="/play" className="button button-bus h-14 px-6 text-[19px]">
                    Write your own <ArrowRight className="h-[18px] w-[18px]" />
                  </Link>
                )}
              </>
            }
          >
            {next ? `That is right. Ticket ${number} is yours.` : 'That is right. You reached the last stop.'}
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
