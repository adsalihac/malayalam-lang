import type * as Monaco from 'monaco-editor';
import { KEYWORDS } from '@malayalamlang/core';

const KEYWORD_SPELLINGS = KEYWORDS.reduce<string[]>(
  (all, k) => all.concat(k.ml, k.manglish, k.js, k.aliases ?? []),
  ['typeof']
);

const BLOCK_SNIPPETS: Record<string, string> = {
  print: '(${1:"ഹലോ"})',
  if: ' (${1:സത്യം}) {\n  $0\n}',
  while: ' (${1:സത്യം}) {\n  $0\n}',
  for: ' (${1:i} = 0; ${1:i} < ${2:5}; ${1:i}++) {\n  $0\n}',
  function: ' ${1:name}($2) {\n  $0\n}',
};

let registered = false;

/** Teach Monaco the language. Safe to call for every editor. */
export function registerMalayalamLanguage(monaco: typeof Monaco) {
  if (registered) return;
  registered = true;
  defineMalayalamThemes(monaco);
  monaco.languages.register({ id: 'malayalamlang' });

  monaco.languages.setMonarchTokensProvider('malayalamlang', {
    keywords: KEYWORD_SPELLINGS,
    tokenizer: {
      root: [
        // Comments
        [/\/\/.*$/, 'comment'],

        // Strings
        [/"([^"\\]|\\.)*"/, 'string'],
        [/'([^'\\]|\\.)*'/, 'string'],

        // Numbers
        [/\d+(\.\d+)?/, 'number'],

        // Malayalam keywords
        [
          /[\u0D00-\u0D7F][\u0D00-\u0D7F\u200C\u200D\w]*/,
          {
            cases: {
              '@keywords': 'keyword',
              '@default': 'identifier',
            },
          },
        ],

        // Latin identifiers / manglish keywords
        [
          /[a-zA-Z_][\u0D00-\u0D7F\u200C\u200D\w]*/,
          {
            cases: {
              '@keywords': 'keyword',
              '@default': 'identifier',
            },
          },
        ],

        // Operators
        [/[+\-*/%]/, 'operator'],
        [/[=<>!]=?/, 'operator'],
        [/&&|[|][|]/, 'operator'],
        [/\+\+|--/, 'operator'],

        // Delimiters
        [/[{}()[\]]/, 'delimiter'],
        [/[;,]/, 'delimiter'],

        // Whitespace
        [/\s+/, 'white'],
      ],
    },
  } as Monaco.languages.IMonarchLanguage);

  // Typing in either script, or in English, offers both spellings.
  monaco.languages.registerCompletionItemProvider('malayalamlang', {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      const suggestions = KEYWORDS.reduce<Monaco.languages.CompletionItem[]>(
        (all, k, index) =>
          all.concat(
            [k.ml, k.manglish].map((label, script) => ({
              label: { label, description: k.js },
              filterText: `${k.manglish} ${k.js} ${k.ml}`,
              sortText: `${script}${String(index).padStart(2, '0')}`,
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: label + (BLOCK_SNIPPETS[k.js] ?? ''),
              insertTextRules:
                monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range,
            }))
          ),
        []
      );
      return { suggestions };
    },
  });

  monaco.languages.setLanguageConfiguration('malayalamlang', {
    wordPattern: /[\w\u0D00-\u0D7F\u200C\u200D]+/,
    comments: {
      lineComment: '//',
    },
    brackets: [
      ['{', '}'],
      ['(', ')'],
      ['[', ']'],
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    surroundingPairs: [
      { open: '{', close: '}' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    indentationRules: {
      increaseIndentPattern: /^.*\{[^}]*$/,
      decreaseIndentPattern: /^.*\}/,
    },
  });
}

function defineMalayalamThemes(monaco: typeof Monaco) {
  const theme = (
    base: 'vs' | 'vs-dark',
    c: Record<'bg' | 'fg' | 'line' | 'gutter' | 'select' | 'keyword' | 'string' | 'number' | 'comment', string>
  ): Monaco.editor.IStandaloneThemeData => ({
    base,
    inherit: true,
    rules: [
      { token: 'keyword', foreground: c.keyword, fontStyle: 'bold' },
      { token: 'string', foreground: c.string },
      { token: 'number', foreground: c.number },
      { token: 'comment', foreground: c.comment },
      { token: 'identifier', foreground: c.fg },
      { token: 'operator', foreground: c.fg },
      { token: 'delimiter', foreground: c.fg },
    ],
    colors: {
      'editor.background': `#${c.bg}`,
      'editor.foreground': `#${c.fg}`,
      'editor.lineHighlightBackground': `#${c.line}`,
      'editor.selectionBackground': `#${c.select}`,
      'editorCursor.foreground': `#${c.keyword}`,
      'editorLineNumber.foreground': `#${c.gutter}`,
      'editorLineNumber.activeForeground': `#${c.fg}`,
    },
  });

  const night = {
    fg: 'EDF3EA', line: '1B3630', gutter: '5F7A71', select: '2F554B',
    keyword: 'FFC629', string: '7FDCA6', number: 'FF9D92', comment: '8AA39A',
  };
  monaco.editor.defineTheme('malayalam-light', theme('vs', {
    bg: 'FFFFFF', fg: '12302A', line: 'F1F5EE', gutter: '8B9C93', select: 'FFE9A8',
    keyword: 'B81D1A', string: '17693D', number: '1D5FA8', comment: '64776F',
  }));
  monaco.editor.defineTheme('malayalam-dark', theme('vs-dark', { ...night, bg: '142B26' }));
  monaco.editor.defineTheme('malayalam-amoled', theme('vs-dark', { ...night, bg: '000000', line: '0C1512' }));
}

export function getEditorTheme(appTheme?: string): string {
  if (appTheme === 'dark' || appTheme === 'amoled') return `malayalam-${appTheme}`;
  return 'malayalam-light';
}
