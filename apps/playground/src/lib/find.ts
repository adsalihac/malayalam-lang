import { KEYWORDS } from '@malayalamlang/core';
import { MEANINGS } from './meanings';
import { LESSONS } from './lessons';

export interface Found {
  kind: 'Word' | 'Lesson' | 'Game' | 'Page';
  title: string;
  detail: string;
  href: string;
  /** Everything a search may match. */
  text: string;
}

/** The lesson that teaches a word, or the playground's word list if none does. */
const wordHref = (word: string) => {
  const lesson = LESSONS.find((l) => l.explain.split(/[^\u0D00-\u0D7F\u200C\u200D]+/).indexOf(word) !== -1);
  return lesson ? `/learn#${lesson.id}` : '/play?tab=words';
};

const EVERYTHING: Found[] = [
  ...KEYWORDS.map((k): Found => ({
    kind: 'Word',
    title: k.ml,
    detail: `${k.manglish} · ${MEANINGS[k.js]}`,
    href: wordHref(k.ml),
    text: `${k.ml} ${k.manglish} ${k.js} ${MEANINGS[k.js]}`,
  })),
  ...LESSONS.map((l, i): Found => ({
    kind: 'Lesson',
    title: l.en,
    detail: `Stop ${i + 1}`,
    href: `/learn#${l.id}`,
    text: `${l.ml} ${l.en} ${l.id}`,
  })),
  ...[
    { title: 'Drive the bus', href: '/games/drive' },
    { title: 'Put the lines in order', href: '/games/order' },
    { title: 'What will it show?', href: '/games/guess' },
    { title: 'Match the words', href: '/games/words' },
    { title: 'Breakdown', href: '/games/breakdown' },
  ].map((game): Found => ({ kind: 'Game', detail: '', text: game.title, ...game })),
  { kind: 'Page', title: 'Your pass', detail: 'Rank, fares, stickers and the paint shop', href: '/pass', text: 'pass wallet rank fares stickers paint shop profile' },
  { kind: 'Page', title: 'Draw with code', detail: 'Programs that draw lines, shapes and patterns', href: '/draw', text: 'draw drawing paint turtle kolam shapes lines colours art' },
  { kind: 'Page', title: 'Daily trip', detail: 'A small program to write each day', href: '/trip', text: 'daily trip challenge today streak' },
  { kind: 'Page', title: 'Syntax guide', detail: 'The whole language on one page', href: '/guide', text: 'syntax guide reference docs manual' },
];

/** Matches where a word starts with the query come before matches inside one. */
export function findAnything(query: string): Found[] {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return EVERYTHING;
  const rank = ({ text }: Found) => {
    const at = ` ${text.toLowerCase()}`.indexOf(` ${wanted}`);
    if (at !== -1) return 0;
    return text.toLowerCase().indexOf(wanted) === -1 ? 2 : 1;
  };
  return EVERYTHING.map((item) => ({ item, order: rank(item) }))
    .filter(({ order }) => order < 2)
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}
