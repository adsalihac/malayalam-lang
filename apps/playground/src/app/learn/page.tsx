'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { HighlightedCode } from '@/components/HighlightedCode';
import { Output } from '@/components/Output';
import { RunButton } from '@/components/RunButton';
import { SiteHeader } from '@/components/SiteHeader';
import { useProgram } from '@/hooks/useProgram';
import { LESSONS, type Lesson } from '@/lib/lessons';
import { conceptsUsed } from '@/lib/program';
import { replaceWord } from '@/lib/replaceWord';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { KEYWORDS } from '@malayalamlang/core';

export default function LearnPage() {
  const [currentId, setCurrentId] = useState<string>();
  const [done, setDone] = useState<string[]>([]);
  const route = useRef<HTMLOListElement>(null);

  // Go to the stop in the link, else the first one not finished yet.
  useEffect(() => {
    const saved = (storage.get('done') ?? '').split(',').filter((id) => LESSONS.some((l) => l.id === id));
    setDone(saved);
    const open = () => {
      const linked = LESSONS.find((l) => `#${l.id}` === window.location.hash);
      const next = LESSONS.find((l) => saved.indexOf(l.id) === -1);
      setCurrentId((linked ?? next ?? LESSONS[0]).id);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  useEffect(() => {
    route.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [currentId]);

  const go = (id: string) => {
    window.history.replaceState(null, '', `#${id}`);
    setCurrentId(id);
  };

  const complete = (id: string) => {
    if (done.indexOf(id) !== -1) return;
    const next = done.concat(id);
    setDone(next);
    storage.set('done', next.join(','));
  };

  const index = LESSONS.findIndex((l) => l.id === currentId);

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <SiteHeader />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Lessons" className="shrink-0 border-b bg-surface lg:w-[260px] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:py-5">
          <p className="hidden px-6 pb-4 text-soft lg:block">
            {done.length} of {LESSONS.length} stops done
          </p>
          <ol ref={route} className="flex overflow-x-auto px-3 py-3 lg:block lg:px-4 lg:py-0">
            {LESSONS.map((lesson, i) => {
              const isDone = done.indexOf(lesson.id) !== -1;
              const isCurrent = lesson.id === currentId;
              return (
                <li key={lesson.id} className="relative shrink-0">
                  {i < LESSONS.length - 1 && (
                    <span
                      className={cn(
                        'absolute left-1/2 top-[21px] h-1 w-full bg-line lg:left-[22px] lg:top-6 lg:h-full lg:w-1',
                        isDone && 'bg-leaf'
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => go(lesson.id)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cn(
                      'relative flex w-[104px] flex-col items-center gap-1 rounded px-1 py-2 text-center lg:w-full lg:flex-row lg:gap-3 lg:px-2.5 lg:py-2.5 lg:text-left',
                      isCurrent ? 'font-bold' : 'text-soft hover:text-ink'
                    )}
                  >
                    {isCurrent ? (
                      // The bus waits at the stop you are on.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/logo.svg" alt="" className="-mx-1 -my-1 h-9 w-9 shrink-0" />
                    ) : (
                      <span
                        className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 bg-surface text-sm font-bold',
                          isDone && 'border-leaf bg-leaf text-surface'
                        )}
                      >
                        {isDone ? <Check className="h-4 w-4" strokeWidth={3} aria-label="Done" /> : i + 1}
                      </span>
                    )}
                    <span className="leading-tight">
                      <span lang="ml" className="block">{lesson.ml}</span>
                      <span className="hidden text-sm font-normal text-soft lg:block">{lesson.en}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {index !== -1 && (
          <LessonView
            key={currentId}
            lesson={LESSONS[index]}
            next={LESSONS[index + 1]}
            onComplete={() => complete(LESSONS[index].id)}
            onNext={go}
          />
        )}
      </div>
    </div>
  );
}

type Verdict = { passed: true } | { passed: false; hint: string };

function check(lesson: Lesson, output: string[], concepts: string[]): Verdict {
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
  next,
  onComplete,
  onNext,
}: Readonly<{ lesson: Lesson; next?: Lesson; onComplete: () => void; onNext: (id: string) => void }>) {
  const saveKey = `lesson:${lesson.id}`;
  const program = useProgram(storage.get(saveKey) ?? lesson.starter);
  const { code, setCode, run, stop, clear, status } = program;
  const [verdict, setVerdict] = useState<Verdict>();
  const editor = useRef<EditorHandle>();

  const edit = (value: string) => {
    setCode(value);
    storage.set(saveKey, value);
  };

  const replace = (value: string) => {
    clear();
    setVerdict(undefined);
    edit(value);
  };

  const start = async () => {
    setVerdict(undefined);
    const ran = await run();
    if (!ran || ran.result.problem || ran.result.stopped) return;
    const outcome = check(lesson, ran.result.lines.map((l) => l.text), conceptsUsed(ran.compiled));
    setVerdict(outcome);
    if (outcome.passed) onComplete();
  };

  return (
    <main className="grid min-h-0 min-w-0 flex-1 lg:grid-cols-[2fr_3fr]">
      <article className="min-w-0 p-5 sm:p-8 lg:overflow-y-auto">
        <h1 lang="ml" className="painted text-4xl">{lesson.ml}</h1>
        <p className="mt-1 text-xl text-soft">{lesson.en}</p>
        <p className="mt-6 max-w-[60ch] text-lg leading-relaxed">{lesson.explain}</p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-sunken p-4 font-mono text-base leading-8">
          <HighlightedCode code={lesson.sample} />
        </pre>
        <h2 className="mt-8 text-xl font-bold">Your turn</h2>
        <p className="mt-1 max-w-[60ch] text-lg leading-relaxed">{lesson.task}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="button button-plain" onClick={() => replace(lesson.starter)}>
            Start over
          </button>
          <button type="button" className="button button-quiet" onClick={() => replace(lesson.solution)}>
            Show the answer
          </button>
        </div>
      </article>

      <div className="flex min-h-0 min-w-0 flex-col border-t lg:border-l lg:border-t-0">
        <div className="h-[300px] bg-surface lg:h-auto lg:min-h-0 lg:flex-1">
          <CodeEditor
            code={code}
            onChange={edit}
            onRun={start}
            problem={program.problem}
            onReady={(handle) => (editor.current = handle)}
          />
        </div>
        <div className="flex items-center border-y bg-surface px-4 py-2">
          <span className="text-lg font-bold">Output</span>
          <RunButton className="ml-auto" running={status === 'running'} onRun={start} onStop={stop} />
        </div>
        <div className="min-h-[220px] lg:h-[38%] lg:min-h-0 lg:overflow-y-auto">
          {verdict && (
            <div
              role="status"
              className={cn(
                'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5',
                verdict.passed ? 'bg-[#1b7143] text-white' : 'bg-[#ffc629] text-[#12302a]'
              )}
            >
              <p className="min-w-0 flex-1 text-lg font-semibold">
                {verdict.passed ? (next ? 'ശരിയാണ്! That’s right.' : 'ശരിയാണ്! You reached the last stop.') : verdict.hint}
              </p>
              {verdict.passed &&
                (next ? (
                  <button type="button" className="button bg-white text-[#12302a] outline-white" onClick={() => onNext(next.id)}>
                    Next: {next.ml}
                  </button>
                ) : (
                  <Link href="/play" className="button bg-white text-[#12302a] outline-white">
                    Write your own program
                  </Link>
                ))}
            </div>
          )}
          <Output
            program={program}
            onFix={(from, to) => edit(replaceWord(code, from, to))}
            onGoTo={(line, column) => editor.current?.goTo(line, column)}
          />
        </div>
      </div>
    </main>
  );
}
