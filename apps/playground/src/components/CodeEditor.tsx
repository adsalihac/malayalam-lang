'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import type { OnMount } from '@monaco-editor/react';
import { getEditorTheme, registerMalayalamLanguage } from '@/lib/monacoLanguage';
import type { Problem } from '@/lib/errorHelp';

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
}: Readonly<{
  code: string;
  onChange: (code: string) => void;
  onRun: () => void;
  problem?: Problem;
  onReady?: (handle: EditorHandle) => void;
}>) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState<{ editor: EditorInstance; monaco: MonacoInstance }>();
  const [large] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;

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
