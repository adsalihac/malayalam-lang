import type * as Monaco from 'monaco-editor';
import { KEYWORDS } from '@malayalamlang/core';
import { MEANINGS } from './meanings';
import { ASK, type Word } from './words';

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

/** Commands the page on screen gives its programs, besides the keywords. */
let pageWords: Word[] = [];
export function setEditorWords(words: Word[]) {
  pageWords = words;
}
const words = () => [ASK].concat(pageWords);

/** What a word means, for the box shown when it is pointed at. */
export function explainWord(word: string): { ml: string; manglish: string; en: string } | undefined {
  const keyword = KEYWORDS.filter((k) => k.ml === word || k.manglish === word || (k.aliases ?? []).indexOf(word) !== -1)[0];
  if (keyword) return { ml: keyword.ml, manglish: keyword.manglish, en: MEANINGS[keyword.js] };
  return words().filter((w) => w.ml === word || w.manglish === word)[0];
}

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
              label: { label, description: MEANINGS[k.js] },
              detail: `${k.ml} · ${k.manglish}`,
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
      words().forEach((w, index) =>
        [w.ml, w.manglish].forEach((label, script) =>
          suggestions.push({
            label: { label, description: w.en },
            detail: `${w.ml} · ${w.manglish}`,
            filterText: `${w.manglish} ${w.ml}`,
            sortText: `${script}9${String(index).padStart(2, '0')}`,
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: label + (w.args ?? '()'),
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          })
        )
      );
      return { suggestions };
    },
  });

  // Pointing at a keyword or command says what it does, in both spellings.
  monaco.languages.registerHoverProvider('malayalamlang', {
    provideHover: (model, position) => {
      const at = model.getWordAtPosition(position);
      const meaning = at && explainWord(at.word);
      if (!at || !meaning) return null;
      return {
        range: new monaco.Range(position.lineNumber, at.startColumn, position.lineNumber, at.endColumn),
        contents: [{ value: `**${meaning.ml}** · ${meaning.manglish}` }, { value: meaning.en.charAt(0).toUpperCase() + meaning.en.slice(1) }],
      };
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
    c: Record<'bg' | 'fg' | 'line' | 'gutter' | 'select' | 'keyword' | 'string' | 'number' | 'comment', string>
  ): Monaco.editor.IStandaloneThemeData => ({
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: c.keyword },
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
      // Brackets in plain text colour, not a rainbow by depth.
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`editorBracketHighlight.foreground${n}`, `#${c.fg}`])),
    },
  });

  // Code areas stay dark in every theme; only their background follows it.
  const board = {
    fg: 'EAF3EE', line: '2B3423', gutter: '83A098', select: '2F554B',
    keyword: 'FFCF45', string: '8FDFAE', number: 'F0A9A0', comment: '9AB3AA',
  };
  monaco.editor.defineTheme('malayalam-light', theme({ ...board, bg: '0F2823' }));
  monaco.editor.defineTheme('malayalam-dark', theme({ ...board, bg: '0D1C18' }));
  monaco.editor.defineTheme('malayalam-amoled', theme({ ...board, bg: '000000', line: '1A1A0C' }));
}

export function getEditorTheme(appTheme?: string): string {
  if (appTheme === 'dark' || appTheme === 'amoled') return `malayalam-${appTheme}`;
  return 'malayalam-light';
}
