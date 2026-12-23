'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import type { OnMount } from '@monaco-editor/react';
import { getEditorTheme, registerMalayalamLanguage, setEditorWords } from '@/lib/monacoLanguage';
import type { Word } from '@/lib/words';
import { useTyping } from '@/hooks/useTyping';
import type { Problem } from '@/lib/errorHelp';
import { keywordsToSwap, writesManglish } from '@/lib/typing';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <EditorLoading />,
});

function EditorLoading() {
  return <p className="p-5 text-white/70">Opening the editor…</p>;
}

type EditorInstance = Parameters<OnMount>[0];
type MonacoInstance = Parameters<OnMount>[1];

export interface EditorHandle {
  insert: (text: string) => void;
  /** Adds a line of code at the cursor, indented to match. */
  insertLine: (text: string) => void;
  goTo: (line: number, column: number) => void;
}

export function CodeEditor({
  code,
  onChange,
  onRun,
  problem,
  onReady,
  atLine,
  words,
}: Readonly<{
  /** Commands this page gives its programs, offered as you type. */
  words?: Word[];
  code: string;
  onChange: (code: string) => void;
  onRun: () => void;
  problem?: Problem;
  onReady?: (handle: EditorHandle) => void;
  /** The line a step-by-step run is on; the bus waits beside it. */
  atLine?: number;
}>) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState<{ editor: EditorInstance; monaco: MonacoInstance }>();
  const [large] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  const [typing] = useTyping();
  const typingRef = useRef(typing);
  typingRef.current = typing;

  useEffect(() => {
    setEditorWords(words ?? []);
    return () => setEditorWords([]);
  }, [words]);

  useEffect(() => {
    if (!mounted) return;
    const { editor, monaco } = mounted;
    const marks = editor.createDecorationsCollection(
      atLine
        ? [{ range: new monaco.Range(atLine, 1, atLine, 1), options: { isWholeLine: true, className: 'run-line', glyphMarginClassName: 'run-line-bus' } }]
        : []
    );
    if (atLine) editor.revealLineInCenterIfOutsideViewport(atLine);
    return () => marks.clear();
  }, [mounted, atLine]);

  useEffect(() => {
    const model = mounted?.editor.getModel();
    if (!mounted || !model) return;
    const { monaco } = mounted;
    const line = Math.min(problem?.line ?? 0, model.getLineCount());
    monaco.editor.setModelMarkers(
      model,
      'malayalamlang',
      problem && line
        ? [
            {
              severity: monaco.MarkerSeverity.Error,
              message: `${problem.ml}\n${problem.en}`,
              startLineNumber: line,
              startColumn: problem.column ?? 1,
              endLineNumber: line,
              endColumn: model.getWordAtPosition({ lineNumber: line, column: problem.column ?? 1 })?.endColumn ?? (problem.column ?? 1) + 1,
            },
          ]
        : []
    );
  }, [mounted, problem]);

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRunRef.current());
    // A keyword finished in English letters turns into Malayalam.
    let swapping = false;
    editor.onDidChangeModelContent((event) => {
      const model = editor.getModel();
      if (swapping || !typingRef.current || !model || event.changes.length !== 1 || event.isUndoing || event.isRedoing) return;
      const { range, text } = event.changes[0];
      // Typing only: pasted or loaded code keeps the spelling it came with.
      if (text.length === 0 || text.length > 2 && !/^\r?\n\s*$/.test(text)) return;
      const lineNumber = range.startLineNumber;
      const line = model.getLineContent(lineNumber);
      const swaps = keywordsToSwap(line, text.indexOf('\n') === -1 ? range.startColumn - 1 + text.length : undefined);
      if (swaps.length === 0) return;
      // Someone writing in Manglish on purpose keeps their spelling.
      const rest = model.getLinesContent().map((other, i) => (i === lineNumber - 1 ? swaps.reduce((l, s) => l.slice(0, s.start) + ' '.repeat(s.end - s.start) + l.slice(s.end), other) : other));
      if (writesManglish(rest.join('\n'))) return;
      swapping = true;
      editor.executeEdits(
        'manglish',
        swaps.map((s) => ({ range: new monaco.Range(lineNumber, s.start + 1, lineNumber, s.end + 1), text: s.ml }))
      );
      swapping = false;
    });
    // Widths are measured on mount, so measure again once web fonts are in.
    document.fonts?.ready.then(() => monaco.editor.remeasureFonts());
    onReady?.({
      insert: (text) => {
        const selection = editor.getSelection();
        if (selection) editor.executeEdits('insert', [{ range: selection, text, forceMoveMarkers: true }]);
        editor.focus();
      },
      insertLine: (text) => {
        const model = editor.getModel();
        const lineNumber = editor.getPosition()?.lineNumber;
        if (!model || !lineNumber) return;
        const line = model.getLineContent(lineNumber);
        const end = line.length + 1;
        const indent = /^\s*/.exec(line)?.[0] ?? '';
        const added = line.trim() ? `\n${indent}${/\{\s*$/.test(line) ? '  ' : ''}${text}` : text;
        editor.executeEdits('insert', [
          { range: { startLineNumber: lineNumber, startColumn: end, endLineNumber: lineNumber, endColumn: end }, text: added },
        ]);
        const at = line.trim() ? lineNumber + 1 : lineNumber;
        editor.setPosition({ lineNumber: at, column: model.getLineMaxColumn(at) });
        editor.revealLineInCenterIfOutsideViewport(at);
      },
      goTo: (lineNumber, column) => {
        editor.setPosition({ lineNumber, column });
        editor.revealLineInCenterIfOutsideViewport(lineNumber);
        editor.focus();
      },
    });
    setMounted({ editor, monaco });
  };

  return (
    <MonacoEditor
      height="100%"
      language="malayalamlang"
      value={code}
      theme={getEditorTheme(resolvedTheme)}
      loading={<EditorLoading />}
      beforeMount={registerMalayalamLanguage}
      onMount={handleMount}
      onChange={(value) => onChange(value ?? '')}
      options={{
        ariaLabel: 'Code editor',
        fontSize: large ? 20 : 17,
        fontFamily: "var(--font-mono), var(--font-sans), monospace",
        lineHeight: 1.9,
        minimap: { enabled: false },
        glyphMargin: atLine !== undefined,
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        tabSize: 2,
        autoIndent: 'full',
        automaticLayout: true,
        renderLineHighlight: 'line',
        renderLineHighlightOnlyWhenFocus: true,
        // Malayalam letters are not suspicious lookalikes here.
        unicodeHighlight: { ambiguousCharacters: false, invisibleCharacters: false },
        wordBasedSuggestions: 'currentDocument',
        lineNumbersMinChars: 3,
        folding: false,
        bracketPairColorization: { enabled: false },
        guides: { indentation: false },
        padding: { top: 14, bottom: 14 },
        overviewRulerLanes: 0,
        overviewRulerBorder: false,
        hideCursorInOverviewRuler: true,
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      }}
    />
  );
}
