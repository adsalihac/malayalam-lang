import { trace } from '../trace';

/** Breakdown: a program with one broken line. Find the line, then pick the repair. */
export interface Breakdown {
  id: string;
  en: string;
  /** What the bus is doing wrong, in a few words. */
  title: string;
  /** What it should do. */
  task: string;
  /** Kili's clue, which points at the fault without naming the line. */
  clue: string;
  lines: string[];
  /** The broken line, counted from 1. */
  bad: number;
  /** The right repair comes first here; the page shuffles them. */
  repairs: [string, string, string];
  /** Why the repair works. */
  why: string;
}

export const BREAKDOWNS: Breakdown[] = [
  {
    id: 'quotes',
    en: 'The wrong sign',
    title: 'The sign shows the wrong thing',
    task: 'The board should show where the bus is going: കൊച്ചി.',
    clue: 'Quote marks turn a name into plain text.',
    lines: ['സ്ഥലം = "കൊച്ചി"', 'കാണിക്കുക("സ്ഥലം")'],
    bad: 2,
    repairs: ['കാണിക്കുക(സ്ഥലം)', 'കാണിക്കുക("കൊച്ചി സ്ഥലം")', 'കാണിക്കുക(കൊച്ചി)'],
    why: 'Without quote marks, സ്ഥലം means the value it holds.',
  },
  {
    id: 'fare',
    en: 'The wrong total',
    title: 'The total is far too small',
    task: 'Three people buy a 12 rupee ticket each. It should show 36.',
    clue: 'Each of them pays the whole fare.',
    lines: ['ടിക്കറ്റ് = 12', 'ആളുകൾ = 3', 'കാണിക്കുക(ടിക്കറ്റ് + ആളുകൾ)'],
    bad: 3,
    repairs: ['കാണിക്കുക(ടിക്കറ്റ് * ആളുകൾ)', 'കാണിക്കുക(ടിക്കറ്റ് - ആളുകൾ)', 'കാണിക്കുക("36" + ആളുകൾ)'],
    why: 'Three lots of 12 is a times sum, so it needs * and not +.',
  },
  {
    id: 'full',
    en: 'A full bus',
    title: 'It lets people on a full bus',
    task: 'With no seats left it should show അടുത്ത ബസ്.',
    clue: 'Is zero seats enough to get on?',
    lines: ['സീറ്റ് = 0', 'എങ്കിൽ (സീറ്റ് >= 0) {', '  കാണിക്കുക("കയറാം")', '} അല്ലെങ്കിൽ {', '  കാണിക്കുക("അടുത്ത ബസ്")', '}'],
    bad: 2,
    repairs: ['എങ്കിൽ (സീറ്റ് > 0) {', 'എങ്കിൽ (സീറ്റ് == 0) {', 'എങ്കിൽ (സീറ്റ് < 1) {'],
    why: 'There must be more than zero seats, so the test is > 0.',
  },
  {
    id: 'count',
    en: 'Never stops',
    title: 'The bus never stops counting',
    task: 'It should call out 3, 2, 1 and stop.',
    clue: 'It should stop at 1!',
    lines: ['സീറ്റ് = 3', 'എന്ത് (സീറ്റ് > 0) {', '  കാണിക്കുക(സീറ്റ്)', '  സീറ്റ് = സീറ്റ് + 1', '}'],
    bad: 4,
    repairs: ['  സീറ്റ് = സീറ്റ് - 1', '  സീറ്റ് = 0', '  സീറ്റ് = സീറ്റ് * 1'],
    why: 'The seats have to go down each round, or the test never turns false.',
  },
  {
    id: 'short',
    en: 'One stop short',
    title: 'It stops one short',
    task: 'It should count every stop from 1 to 5.',
    clue: 'What happens when i reaches 5?',
    lines: ['എതിരായ (i = 1; i < 5; i++) {', '  കാണിക്കുക(i)', '}'],
    bad: 1,
    repairs: ['എതിരായ (i = 1; i <= 5; i++) {', 'എതിരായ (i = 0; i < 5; i++) {', 'എതിരായ (i = 1; i < 4; i++) {'],
    why: '< 5 stops before 5. <= 5 lets the last round run.',
  },
  {
    id: 'total',
    en: 'A forgetful total',
    title: 'The total keeps forgetting',
    task: 'It should add 1, 2 and 3 and show 6.',
    clue: 'Each round throws away what was there before.',
    lines: ['ആകെ = 0', 'എതിരായ (i = 1; i <= 3; i++) {', '  ആകെ = i', '}', 'കാണിക്കുക(ആകെ)'],
    bad: 3,
    repairs: ['  ആകെ = ആകെ + i', '  ആകെ = ആകെ + 1', '  i = ആകെ + i'],
    why: 'A running total is what it already was, plus the new amount.',
  },
  {
    id: 'meter',
    en: 'The fare meter',
    title: 'Every trip costs the same',
    task: 'The fare is 8 rupees plus 2 for each kilometre, so 10 km should show 28.',
    clue: 'The meter never looks at how far you went.',
    lines: ['ഫങ്ക്ഷൻ നിരക്ക്(ദൂരം) {', '  മടങ്ങി 8', '}', 'കാണിക്കുക(നിരക്ക്(10))'],
    bad: 2,
    repairs: ['  മടങ്ങി 8 + ദൂരം * 2', '  മടങ്ങി 8 * 2', '  മടങ്ങി ദൂരം + 8'],
    why: 'The answer has to use ദൂരം, twice over, on top of the 8.',
  },
  {
    id: 'first',
    en: 'A missed stop',
    title: 'It misses the first stop',
    task: 'It should show all three stops, starting with ആലുവ.',
    clue: 'Lists start counting at 0.',
    lines: ['സ്റ്റോപ്പുകൾ = ["ആലുവ", "കളമശ്ശേരി", "ഇടപ്പള്ളി"]', 'എതിരായ (i = 1; i < 3; i++) {', '  കാണിക്കുക(സ്റ്റോപ്പുകൾ[i])', '}'],
    bad: 2,
    repairs: ['എതിരായ (i = 0; i < 3; i++) {', 'എതിരായ (i = 1; i <= 3; i++) {', 'എതിരായ (i = 0; i < 2; i++) {'],
    why: 'The first thing in a list is number 0, so the loop starts there.',
  },
];

/** The program with its broken line swapped for a repair. */
export const repaired = (bus: Breakdown, repair: string): string =>
  bus.lines.map((line, i) => (i === bus.bad - 1 ? repair : line)).join('\n');

/** How many lines of a runaway program are worth showing. */
const ENOUGH = 3;

/** What a program shows, as lines for a ticket. A program that runs away or breaks says so on the last line. */
export function shows(source: string): { lines: string[]; ends: boolean } {
  const run = trace(source, 80);
  if (run.end === 'too-long') return { lines: run.output.slice(0, ENOUGH).concat('… and never stops'), ends: false };
  if (run.end === 'failed') return { lines: run.output.concat('… then it breaks down'), ends: false };
  return { lines: run.output.length ? run.output : ['(nothing)'], ends: true };
}

export const expectedOf = (bus: Breakdown) => shows(repaired(bus, bus.repairs[0])).lines;
