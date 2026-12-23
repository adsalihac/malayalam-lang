'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowLeftRight, ChevronDown, Download, FileUp, Link2, MoreHorizontal, RotateCcw } from 'lucide-react';
import { convertScript, type Script } from '@malayalamlang/core';
import { CodeEditor, type EditorHandle } from '@/components/CodeEditor';
import { JavaScriptView } from '@/components/JavaScriptView';
import { Journey } from '@/components/Journey';
import { Menu, MenuItem } from '@/components/Menu';
import { Output } from '@/components/Output';
import { RunButton } from '@/components/RunButton';
import { ScriptSwitch } from '@/components/ScriptSwitch';
import { SiteHeader } from '@/components/SiteHeader';
import { WordList } from '@/components/WordList';
import { useProgram } from '@/hooks/useProgram';
import { EXAMPLES } from '@/lib/examples';
import { replaceWord } from '@/lib/replaceWord';
import { createShareLink, readShareLink } from '@/lib/share';
import { storage } from '@/lib/storage';

const DRAFT = 'draft';

const TABS = [
  { value: 'output', label: 'Output' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'journey', label: 'How it’s read' },
  { value: 'words', label: 'Words' },
];

export default function PlaygroundPage() {
  const program = useProgram(EXAMPLES[0].code);
  const { code, setCode, compiled, run, stop, clear, status } = program;
  const [tab, setTab] = useState('output');
  const [notice, setNotice] = useState('');
  const [script, setScript] = useState<Script>('malayalam');
  /** The shared program on screen; the user's own draft is safe until they edit it. */
  const [shared, setShared] = useState<string | null>(null);
  const loaded = useRef(false);
  const editor = useRef<EditorHandle>();
  const fileInput = useRef<HTMLInputElement>(null);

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
    const first = compiled.tokens?.find((t) => t.keyword);
    if (first) setScript(/[a-z]/i.test(first.value) ? 'manglish' : 'malayalam');
  }, [compiled]);

  const load = (next: string) => {
    edit(next);
    clear();
  };

  const start = () => {
    setTab('output');
    void run();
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

  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader />

      <div className="flex shrink-0 items-center gap-2 border-b bg-surface px-3 py-2 sm:px-6">
        <Menu
          trigger={
            <button type="button" className="button button-plain px-3">
              Examples <ChevronDown className="h-4 w-4" />
            </button>
          }
        >
          {EXAMPLES.map((example) => (
            <MenuItem key={example.id} onSelect={() => load(example.code)} className="block">
              <span className="block font-semibold">{example.label}</span>
              <span className="block text-sm text-soft">{example.description}</span>
            </MenuItem>
          ))}
        </Menu>

        <ScriptSwitch value={script} onChange={switchScript} className="hidden sm:flex" />

        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="button button-quiet hidden sm:inline-flex" onClick={share}>
            <Link2 className="h-4 w-4" /> Copy link
          </button>
          <Menu
            align="end"
            trigger={
              <button type="button" className="button button-quiet w-10 !px-0" aria-label="More actions">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            }
          >
            <MenuItem className="sm:hidden" onSelect={share}>
              <Link2 className="h-4 w-4 text-soft" /> Copy link
            </MenuItem>
            <MenuItem
              className="sm:hidden"
              onSelect={() => switchScript(script === 'malayalam' ? 'manglish' : 'malayalam')}
            >
              <ArrowLeftRight className="h-4 w-4 text-soft" />
              Switch to {script === 'malayalam' ? 'Manglish' : 'മലയാളം'}
            </MenuItem>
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
      </div>

      <div role="status">
        {(notice || shared !== null) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-[#ffc629] px-4 py-2 text-[#12302a] sm:px-6">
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

      <main className="grid min-h-0 flex-1 grid-rows-[1fr_1fr] lg:grid-cols-[3fr_2fr] lg:grid-rows-1">
        <div className="min-h-0 min-w-0 bg-surface">
          <CodeEditor
            code={code}
            onChange={edit}
            onRun={start}
            problem={program.problem}
            onReady={(handle) => (editor.current = handle)}
          />
        </div>

        <Tabs.Root value={tab} onValueChange={setTab} className="flex min-h-0 min-w-0 flex-col border-t lg:border-l lg:border-t-0">
          <Tabs.List className="flex shrink-0 overflow-x-auto border-b px-2" aria-label="Results">
            {TABS.map(({ value, label }) => (
              <Tabs.Trigger
                key={value}
                value={value}
                className="h-11 whitespace-nowrap border-y-[3px] border-transparent px-3 text-[15px] font-semibold text-soft hover:text-ink data-[state=active]:border-b-bus data-[state=active]:text-ink"
              >
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.Content value="output" className="min-h-0 flex-1 overflow-y-auto">
            <Output
              program={program}
              onFix={(from, to) => edit(replaceWord(code, from, to))}
              onGoTo={(line, column) => editor.current?.goTo(line, column)}
            />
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
