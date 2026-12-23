'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { ChevronDown, Download, FileUp, Link2, MoreHorizontal, RotateCcw } from 'lucide-react';
import { convertScript, type Script } from '@malayalamlang/core';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { JavaScriptView } from '@/components/JavaScriptView';
import { Journey } from '@/components/Journey';
import { Menu, MenuItem } from '@/components/Menu';
import { OutputTicket } from '@/components/Output';
import { ProblemCard } from '@/components/ProblemCard';
import { RunButton } from '@/components/RunButton';
import { ScriptSwitch } from '@/components/ScriptSwitch';
import { SiteHeader } from '@/components/SiteHeader';
import { StopScene } from '@/components/StopScene';
import { TypingToggle } from '@/components/TypingToggle';
import { WatchRun } from '@/components/WatchRun';
import { WordList } from '@/components/WordList';
import { useProgram } from '@/hooks/useProgram';
import { noteRun } from '@/lib/pass';
import { conceptsUsed, scriptOf } from '@/lib/program';
import { EXAMPLES } from '@/lib/examples';
import { replaceWord } from '@/lib/replaceWord';
import { createShareLink, readShareLink } from '@/lib/share';
import { storage } from '@/lib/storage';

const DRAFT = 'draft';

const TABS = [
  { value: 'output', label: 'Output' },
  { value: 'watch', label: 'Watch it run' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'journey', label: 'Steps' },
  { value: 'words', label: 'Words' },
];

export default function PlaygroundPage() {
  const program = useProgram(EXAMPLES[0].code);
  const { code, setCode, compiled, run, stop, clear, status } = program;
  const [tab, setTab] = useState('output');
  const [notice, setNotice] = useState('');
  const [atLine, setAtLine] = useState<number>();
  const [script, setScript] = useState<Script>('malayalam');
  /** The shared program on screen; the user's own draft is safe until they edit it. */
  const [shared, setShared] = useState<string | null>(null);
  const loaded = useRef(false);
  const editor = useRef<EditorHandle>();
  const fileInput = useRef<HTMLInputElement>(null);

  // A search for a word lands on the word list.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tab') === 'words') setTab('words');
  }, []);

  // Open the program in the link if there is one, else the saved draft.
  useEffect(() => {
    const open = async () => {
      const { hash } = window.location;
      const fromLink = await readShareLink(hash);
      if (fromLink !== null) {
        setShared(fromLink);
        setCode(fromLink);
        clear();
      } else {
        if (hash) setNotice('That link is damaged, so your own program is open instead.');
        const draft = loaded.current ? null : storage.get(DRAFT);
        if (draft) setCode(draft);
      }
      loaded.current = true;
    };
    void open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [setCode, clear]);

  const edit = useCallback(
    (next: string) => {
      setCode(next);
      if (!loaded.current || next === shared) return;
      storage.set(DRAFT, next);
      setShared(null);
      // The link no longer matches what is on screen.
      if (window.location.hash) window.history.replaceState(null, '', '/play');
    },
    [setCode, shared]
  );

  // Show the script the program is actually written in.
  useEffect(() => {
    const used = scriptOf(compiled);
    if (used) setScript(used);
  }, [compiled]);

  const load = (next: string) => {
    edit(next);
    clear();
  };

  // A program counts towards the sticker once, however often it is run.
  const counted = useRef('');
  const start = async () => {
    setTab('output');
    const source = code;
    const ran = await run();
    if (!ran || ran.result.problem || ran.result.stopped || counted.current === source) return;
    counted.current = source;
    noteRun(conceptsUsed(ran.compiled), 'playground');
  };

  const switchScript = (to: Script) => {
    try {
      edit(convertScript(code, to));
      setNotice('');
    } catch {
      setNotice('Fix the mistake in your code before switching script.');
    }
  };

  const share = async () => {
    const link = await createShareLink(code);
    try {
      await navigator.clipboard.writeText(link);
      setNotice('Link copied. Anyone who opens it gets this program.');
    } catch {
      window.history.replaceState(null, '', link);
      setNotice('Copying was blocked, so the link is in your address bar. Copy it from there.');
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'program.ml';
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const example = EXAMPLES.find((e) => e.code === code);

  return (
    <div className="flex min-h-[calc(100dvh-var(--tabs))] flex-col lg:h-dvh">
      <SiteHeader />

      <div role="status">
        {(notice || shared !== null) && (
          <div className="flex min-h-[48px] flex-wrap items-center gap-x-4 gap-y-1 bg-sun px-5 py-2 text-lg text-paint sm:px-8">
            {notice || 'You opened a shared program. Your own is safe until you edit this one.'}
            {!notice && storage.get(DRAFT) && (
              <button
                type="button"
                className="font-semibold underline underline-offset-4"
                onClick={() => load(storage.get(DRAFT) ?? '')}
              >
                Go back to mine
              </button>
            )}
          </div>
        )}
      </div>

      <main className="grid min-h-0 flex-1 lg:grid-cols-[5fr_4fr]">
        <section aria-label="Your program" className="board flex min-h-0 min-w-0 flex-col bg-board text-[#eaf3ee]">
          <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-5">
            <Menu
              trigger={
                <button type="button" className="icon-button min-w-0 shrink px-2 text-xl font-bold" aria-label={`${example?.label ?? 'My program'}. Open an example`}>
                  <span className="truncate">{example?.label ?? 'My program'}</span> <ChevronDown className="h-[18px] w-[18px] shrink-0" />
                </button>
              }
            >
              {EXAMPLES.map((e) => (
                <MenuItem key={e.id} onSelect={() => load(e.code)} className="block">
                  <span className="block font-semibold">{e.label}</span>
                  <span className="block text-sm text-soft">{e.description}</span>
                </MenuItem>
              ))}
            </Menu>
            <div className="flex items-center gap-1">
              <TypingToggle />
              <ScriptSwitch value={script} onChange={switchScript} />
            </div>
          </div>
          <div className="h-[42dvh] lg:h-auto lg:min-h-0 lg:flex-1">
            <CodeEditor
              code={code}
              onChange={edit}
              onRun={start}
              problem={program.problem}
              atLine={tab === 'watch' ? atLine : undefined}
              onReady={(handle) => (editor.current = handle)}
            />
          </div>
          <div className="flex items-center gap-1 px-3 pb-6 pt-3 sm:gap-2.5 sm:px-5">
            <span className="mr-auto hidden pl-3 text-white/75 sm:inline">
              {shared === null ? 'Saved in this browser' : 'A shared program'}
            </span>
            <button type="button" className="icon-button px-3 text-[17px] font-semibold" onClick={share}>
              <Link2 className="h-[18px] w-[18px]" /> Copy link
            </button>
            <Menu
              align="end"
              trigger={
                <button type="button" className="icon-button mr-auto sm:mr-0" aria-label="More actions">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              }
            >
              <MenuItem onSelect={() => fileInput.current?.click()}>
                <FileUp className="h-4 w-4 text-soft" /> Open a .ml file
              </MenuItem>
              <MenuItem onSelect={download}>
                <Download className="h-4 w-4 text-soft" /> Download as .ml
              </MenuItem>
              <MenuItem onSelect={() => load('')}>
                <RotateCcw className="h-4 w-4 text-soft" /> Start empty
              </MenuItem>
            </Menu>
            <input
              ref={fileInput}
              type="file"
              accept=".ml,.txt,text/plain"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) load(await file.text());
              }}
            />
            <RunButton running={status === 'running'} onRun={start} onStop={stop} />
          </div>
        </section>

        <Tabs.Root value={tab} onValueChange={setTab} className="flex min-h-0 min-w-0 flex-col bg-surface">
          <Tabs.List className="flex shrink-0 overflow-x-auto px-1 sm:px-3" aria-label="Results">
            {TABS.map(({ value, label }) => (
              <Tabs.Trigger
                key={value}
                value={value}
                className="h-[60px] whitespace-nowrap border-y-[6px] border-transparent px-3 text-[17px] font-bold text-soft -outline-offset-4 hover:text-ink data-[state=active]:border-b-sun data-[state=active]:text-ink sm:px-4 lg:h-[68px]"
              >
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.Content value="output" className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-sky data-[state=inactive]:hidden">
            {program.problem && (
              <ProblemCard
                problem={program.problem}
                onFix={(from, to) => edit(replaceWord(code, from, to))}
                onGoTo={(line, column) => editor.current?.goTo(line, column)}
              />
            )}
            <div className="overflow-hidden px-5 sm:px-8 lg:px-[clamp(1.25rem,3vw,3rem)]">
              <OutputTicket program={program} />
            </div>
            <StopScene className="mt-auto shrink-0 pt-6" />
          </Tabs.Content>
          <Tabs.Content value="watch" className="flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden">
            {tab === 'watch' && <WatchRun code={code} onLine={setAtLine} className="flex-1" />}
          </Tabs.Content>
          <Tabs.Content value="javascript" className="min-h-0 flex-1 overflow-y-auto">
            <JavaScriptView compiled={compiled} />
          </Tabs.Content>
          <Tabs.Content value="journey" className="min-h-0 flex-1 overflow-y-auto">
            <Journey compiled={compiled} />
          </Tabs.Content>
          <Tabs.Content value="words" className="min-h-0 flex-1 overflow-y-auto">
            <WordList onPick={(word) => editor.current?.insert(word)} />
          </Tabs.Content>
        </Tabs.Root>
      </main>
    </div>
  );
}
