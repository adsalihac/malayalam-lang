'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Download, RotateCcw } from 'lucide-react';
import { KiliPicture } from '@/components/art/Crew';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { DrawPaper, savePicture } from '@/components/DrawPaper';
import { Menu, MenuItem } from '@/components/Menu';
import { OutputLines } from '@/components/Output';
import { ProblemCard } from '@/components/ProblemCard';
import { RunButton } from '@/components/RunButton';
import { TypingToggle } from '@/components/TypingToggle';
import { useProgram } from '@/hooks/useProgram';
import { COLOURS, DRAWINGS, drawWorld, PAPER, PEN_COMMANDS, readDraw } from '@/lib/draw';
import { storage } from '@/lib/storage';
import { DRAW_WORDS } from '@/lib/words';

const DRAFT = 'drawing';

export default function DrawPage() {
  const program = useProgram(DRAWINGS[0].code, drawWorld);
  const { code, setCode, run, stop, clear, status, problem } = program;
  const editor = useRef<EditorHandle>();
  const loaded = useRef(false);
  const [ran, setRan] = useState(false);

  const start = useCallback(async () => {
    setRan(true);
    await run();
  }, [run]);

  // Open the saved drawing if there is one, and draw it straight away.
  useEffect(() => {
    const draft = storage.get(DRAFT);
    if (draft) setCode(draft);
    loaded.current = true;
    void run(draft ?? DRAWINGS[0].code);
  }, [setCode, run]);

  const edit = (next: string) => {
    setCode(next);
    if (loaded.current) storage.set(DRAFT, next);
  };

  const load = (next: string) => {
    edit(next);
    clear();
    void run(next);
  };

  const { strokes, printed } = useMemo(() => readDraw(program.lines), [program.lines]);
  const drawn = strokes.filter((s) => s.drawn).length;
  const offPaper = strokes.some((s) => s.drawn && Math.max(Math.abs(s.x2), Math.abs(s.y2)) > PAPER / 2);
  const example = DRAWINGS.find((d) => d.code === code);

  let note = 'Press Run and I will draw what your program says.';
  if (status === 'running') note = 'Drawing…';
  else if (offPaper) note = 'Some lines ran off the paper. It is 400 across, so try smaller numbers.';
  else if (drawn > 0) note = `${drawn} ${drawn === 1 ? 'line' : 'lines'} drawn. Change a number and run it again.`;
  else if (ran && status === 'done') note = 'Nothing was drawn. Use മുന്നോട്ട്(50) to draw a line.';

  return (
    <main className="grid min-h-0 flex-1 lg:grid-cols-[5fr_4fr]">
      <section aria-label="Your program" className="board flex min-h-0 min-w-0 flex-col bg-board text-[#eaf3ee]">
        <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-5">
          <h1 className="sr-only">Draw with code</h1>
          <Menu
            trigger={
              <button type="button" className="icon-button min-w-0 shrink px-2 text-xl font-bold" aria-label={`${example?.label ?? 'My drawing'}. Open an example`}>
                <span className="truncate">{example?.label ?? 'My drawing'}</span> <ChevronDown className="h-[18px] w-[18px] shrink-0" />
              </button>
            }
          >
            {DRAWINGS.map((d) => (
              <MenuItem key={d.id} onSelect={() => load(d.code)} className="block">
                <span className="block font-semibold">{d.label}</span>
                <span className="block text-sm text-soft">{d.description}</span>
              </MenuItem>
            ))}
          </Menu>
          <TypingToggle />
        </div>
        <div className="h-[42dvh] lg:h-auto lg:min-h-0 lg:flex-1">
          <CodeEditor code={code} onChange={edit} onRun={start} problem={problem} words={DRAW_WORDS} onReady={(handle) => (editor.current = handle)} />
        </div>
        <div className="flex items-center justify-end gap-1 px-3 pb-6 pt-3 sm:gap-2.5 sm:px-5">
          <button type="button" className="icon-button mr-auto px-3 text-[17px] font-semibold" onClick={() => load('')}>
            <RotateCcw className="h-[18px] w-[18px]" /> Start empty
          </button>
          <button type="button" className="icon-button px-3 text-[17px] font-semibold" disabled={drawn === 0} onClick={() => savePicture(strokes)}>
            <Download className="h-[18px] w-[18px]" /> <span className="sr-only sm:not-sr-only">Save picture</span>
          </button>
          <RunButton running={status === 'running'} onRun={start} onStop={stop} />
        </div>
      </section>

      <section aria-label="Your drawing" className="flex min-h-0 min-w-0 flex-col overflow-y-auto bg-surface">
        {problem && <ProblemCard problem={problem} code={code} onChange={edit} onGoTo={(line, column) => editor.current?.goTo(line, column)} />}
        <div className="day bg-sky px-5 py-5 sm:px-8">
          <DrawPaper strokes={strokes} className="mx-auto w-full max-w-[min(100%,52dvh)] lg:max-w-[min(100%,calc(100dvh-420px))]" />
        </div>
        <div role="status" className="flex items-center gap-4 bg-sun px-5 py-3 text-paint sm:px-8">
          <KiliPicture className="w-12 shrink-0" />
          <p className="text-lg font-semibold leading-snug">{note}</p>
        </div>
        {printed.length > 0 && (
          <div className="px-5 py-4 sm:px-8">
            <h2 className="text-[17px] font-bold text-soft">Printed</h2>
            <OutputLines lines={printed} className="font-mono text-xl" />
          </div>
        )}
        <div className="px-5 py-5 sm:px-8">
          <h2 className="painted text-2xl">Commands</h2>
          <p className="mt-1 text-soft">Press one to add it to your program.</p>
          <ul className="mt-3 divide-y">
            {PEN_COMMANDS.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-4 py-1">
                <button
                  type="button"
                  lang="ml"
                  onClick={() => editor.current?.insertLine(c.ml + c.sample)}
                  className="tok-keyword -ml-2 min-h-[44px] px-2 text-left font-mono text-lg hover:bg-sunken"
                >
                  {c.ml}{c.sample}
                </button>
                <span className="text-soft">{c.en}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-[17px] font-bold">Colours</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {COLOURS.map((c) => (
              <li key={c.ml}>
                <button
                  type="button"
                  lang="ml"
                  onClick={() => editor.current?.insertLine(`നിറം("${c.ml}")`)}
                  className="flex min-h-[44px] items-center gap-2 bg-sunken px-3 text-lg font-semibold hover:bg-paper-yellow hover:text-paint"
                >
                  <span aria-hidden="true" className="h-5 w-5 border-2 border-paint" style={{ background: c.hex }} />
                  {c.ml}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
