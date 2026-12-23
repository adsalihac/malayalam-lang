import { BREAKDOWNS } from './games/breakdown';
import { DRIVE_LEVELS, FARE, find } from './games/drive';
import { GUESS_ROUNDS } from './games/guess';
import { ORDER_PUZZLES } from './games/order';
import { bestTimeKey, WORD_ROUNDS } from './games/words';
import { LESSONS } from './lessons';
import { announce, storage } from './storage';

/**
 * The pass: fares earned across the lessons and games, the rank they add up
 * to, stars on the roads, stickers, the daily trip and the paint shop.
 *
 * Almost all of it is worked out from progress that is saved anyway, so it can
 * never disagree with the lessons and games themselves.
 */
export interface PassState {
  lessons: string[];
  roads: string[];
  puzzles: string[];
  guesses: string[];
  words: string[];
  /** Broken-down buses repaired. */
  repairs: string[];
  /** Best stars on each road, by road id. */
  stars: Record<string, number>;
  /** Fastest word match, in seconds. */
  bestWords?: number;
  /** A stop was passed without opening its hint. */
  noHint: boolean;
  /** A program with a loop ran to the end. */
  loop: boolean;
  /** Programs run in the playground. */
  runs: number;
  /** Days a daily trip was finished, as YYYY-MM-DD. */
  trips: string[];
  /** Paints bought, and the one on the bus. */
  owned: string[];
  paint: string;
}

export const FARES = { lesson: 20, star: 5, puzzle: 5, round: 5, trip: 25 };

export const RANKS = [
  { id: 'passenger', name: 'Passenger', from: 0 },
  { id: 'conductor', name: 'Conductor', from: 200 },
  { id: 'driver', name: 'Driver', from: 500 },
  { id: 'owner', name: 'Owner', from: 1000 },
] as const;

export type RankId = (typeof RANKS)[number]['id'];

export const PAINTS = [
  { id: 'red', name: 'Kerala red', colour: '#c8231f', price: 0 },
  { id: 'blue', name: 'Lagoon blue', colour: '#1f6fa8', price: 150 },
  { id: 'green', name: 'Paddy green', colour: '#1b7a4a', price: 150 },
  { id: 'purple', name: 'Jamun purple', colour: '#6a3d9a', price: 400 },
];

/** One to three stars for a finished road: fewer lines, more stars. */
export function starsFor(lines: number, par: number): number {
  if (lines <= par) return 3;
  return lines <= par + 2 ? 2 : 1;
}

export const totalStars = (state: PassState) =>
  DRIVE_LEVELS.reduce((sum, road) => sum + (state.roads.indexOf(road.id) === -1 ? 0 : state.stars[road.id] ?? 1), 0);

/** Every rupee earned so far. Ranks go by this, so spending never costs a rank. */
export function earned(state: PassState): number {
  const riders = DRIVE_LEVELS.filter((road) => state.roads.indexOf(road.id) !== -1).reduce(
    (sum, road) => sum + find(road.map, 'P').length * FARE,
    0
  );
  return (
    state.lessons.length * FARES.lesson +
    riders +
    totalStars(state) * FARES.star +
    (state.puzzles.length + state.repairs.length) * FARES.puzzle +
    (state.guesses.length + state.words.length) * FARES.round +
    state.trips.length * FARES.trip
  );
}

export const spent = (state: PassState) =>
  PAINTS.filter((paint) => state.owned.indexOf(paint.id) !== -1).reduce((sum, paint) => sum + paint.price, 0);

/** What is in the wallet to spend. */
export const wallet = (state: PassState) => earned(state) - spent(state);

export function rankOf(fares: number) {
  const index = RANKS.reduce((best, rank, i) => (fares >= rank.from ? i : best), 0);
  return { index, rank: RANKS[index], next: RANKS[index + 1] as (typeof RANKS)[number] | undefined };
}

/** How far along the rank road the bus is, from 0 at the first stop to 1 at the last. */
export function rankProgress(fares: number): number {
  const { index, rank, next } = rankOf(fares);
  const part = next ? (fares - rank.from) / (next.from - rank.from) : 0;
  return (index + part) / (RANKS.length - 1);
}

const DAY = 24 * 60 * 60 * 1000;

/** The local date as YYYY-MM-DD. */
export function dayOf(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY);

/** Days in a row ending today, or yesterday if today's trip is still to do. */
export function streak(trips: string[], today: string): number {
  const days = trips.map(dayNumber);
  let last = dayNumber(today);
  if (days.indexOf(last) === -1) last -= 1;
  let count = 0;
  while (days.indexOf(last - count) !== -1) count += 1;
  return count;
}

/** The longest run of days in a row there has ever been. */
export function longestStreak(trips: string[]): number {
  const days = trips.map(dayNumber).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  days.forEach((day, i) => {
    run = i > 0 && day === days[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export type StickerId =
  | 'ticket' | 'loop' | 'no-hint' | 'fares' | 'stars' | 'quick'
  | 'stops' | 'own' | 'week' | 'roads' | 'puzzles' | 'paint';

export interface Sticker {
  id: StickerId;
  name: string;
  /** What to do to earn it. */
  goal: string;
  earned: (state: PassState) => boolean;
}

export const STICKERS: Sticker[] = [
  { id: 'ticket', name: 'First ticket', goal: 'Finish stop 1', earned: (s) => s.lessons.length > 0 },
  { id: 'loop', name: 'Round and round', goal: 'Run a program with a loop', earned: (s) => s.loop },
  { id: 'no-hint', name: 'No hints', goal: 'Pass a stop without a hint', earned: (s) => s.noHint },
  { id: 'fares', name: 'Fare collector', goal: 'Collect ₹300', earned: (s) => earned(s) >= 300 },
  { id: 'stars', name: 'Three stars', goal: 'Get 3 stars on a road', earned: (s) => s.roads.some((id) => s.stars[id] === 3) },
  { id: 'quick', name: 'Quick hands', goal: 'Match the words in 30 seconds', earned: (s) => s.bestWords !== undefined && s.bestWords <= 30 },
  { id: 'stops', name: 'Every district', goal: 'Finish all 14 stops', earned: (s) => LESSONS.every((l) => s.lessons.indexOf(l.id) !== -1) },
  { id: 'own', name: 'Own program', goal: 'Run 10 programs in the playground', earned: (s) => s.runs >= 10 },
  { id: 'week', name: 'Week pass', goal: 'Take the daily trip 7 days in a row', earned: (s) => longestStreak(s.trips) >= 7 },
  { id: 'roads', name: 'Every road', goal: 'Drive all the roads', earned: (s) => DRIVE_LEVELS.every((l) => s.roads.indexOf(l.id) !== -1) },
  { id: 'puzzles', name: 'In order', goal: 'Solve every line puzzle', earned: (s) => ORDER_PUZZLES.every((p) => s.puzzles.indexOf(p.id) !== -1) },
  { id: 'paint', name: 'Fresh paint', goal: 'Buy a coat of paint', earned: (s) => s.owned.some((id) => id !== 'red') },
];

export const earnedStickers = (state: PassState) => STICKERS.filter((sticker) => sticker.earned(state));

/** A small program to write, one for each day. */
export interface Trip {
  title: string;
  task: string;
  hint: string;
  starter: string;
  solution: string;
  expected: string[];
}

export const TRIPS: Trip[] = [
  {
    title: 'Say hello three times',
    task: 'Show നമസ്കാരം three times. A loop saves typing.',
    hint: 'എതിരായ (i = 1; i <= 3; i++) { … } runs what is inside three times.',
    starter: '// Show നമസ്കാരം three times\n',
    solution: 'എതിരായ (i = 1; i <= 3; i++) {\n  കാണിക്കുക("നമസ്കാരം")\n}\n',
    expected: ['നമസ്കാരം', 'നമസ്കാരം', 'നമസ്കാരം'],
  },
  {
    title: 'Count the seats',
    task: 'A bus has 12 rows of 4 seats. Show how many seats that is.',
    hint: 'Keep each number in a name, then show one multiplied by the other.',
    starter: 'വരി = 12\nസീറ്റ് = 4\n',
    solution: 'വരി = 12\nസീറ്റ് = 4\nകാണിക്കുക(വരി * സീറ്റ്)\n',
    expected: ['48'],
  },
  {
    title: 'Count down to leaving',
    task: 'Show 5, 4, 3, 2, 1, each on its own line.',
    hint: 'Start a name at 5 and take 1 away each time round, while it is above 0.',
    starter: 'n = 5\n',
    solution: 'n = 5\nഎന്ത് (n > 0) {\n  കാണിക്കുക(n)\n  n = n - 1\n}\n',
    expected: ['5', '4', '3', '2', '1'],
  },
  {
    title: 'Full or not',
    task: 'There are 40 seats and 43 people. Show "നിറഞ്ഞു" if there are more people than seats, otherwise "കയറാം".',
    hint: 'എങ്കിൽ (ആളുകൾ > സീറ്റ്) { … } അല്ലെങ്കിൽ { … }',
    starter: 'സീറ്റ് = 40\nആളുകൾ = 43\n',
    solution: 'സീറ്റ് = 40\nആളുകൾ = 43\nഎങ്കിൽ (ആളുകൾ > സീറ്റ്) {\n  കാണിക്കുക("നിറഞ്ഞു")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("കയറാം")\n}\n',
    expected: ['നിറഞ്ഞു'],
  },
  {
    title: 'The five times table',
    task: 'Show 5, 10, 15, 20 and 25, each on its own line.',
    hint: 'Count i from 1 to 5 and show i * 5.',
    starter: '',
    solution: 'എതിരായ (i = 1; i <= 5; i++) {\n  കാണിക്കുക(i * 5)\n}\n',
    expected: ['5', '10', '15', '20', '25'],
  },
  {
    title: 'A fare for any distance',
    task: 'Write a function നിരക്ക് that takes a distance and gives back 10 plus 3 for each kilometre. Show the fare for 6 kilometres.',
    hint: 'ഫങ്ക്ഷൻ നിരക്ക്(ദൂരം) { മടങ്ങി 10 + ദൂരം * 3 }',
    starter: 'ഫങ്ക്ഷൻ നിരക്ക്(ദൂരം) {\n  \n}\n\nകാണിക്കുക(നിരക്ക്(6))\n',
    solution: 'ഫങ്ക്ഷൻ നിരക്ക്(ദൂരം) {\n  മടങ്ങി 10 + ദൂരം * 3\n}\n\nകാണിക്കുക(നിരക്ക്(6))\n',
    expected: ['28'],
  },
  {
    title: 'Call out the stops',
    task: 'Show every stop in the list, in order.',
    hint: 'Count i from 0 while it is less than length(സ്റ്റോപ്പുകൾ), and show സ്റ്റോപ്പുകൾ[i].',
    starter: 'സ്റ്റോപ്പുകൾ = ["കൊച്ചി", "ആലുവ", "തൃശ്ശൂർ"]\n',
    solution: 'സ്റ്റോപ്പുകൾ = ["കൊച്ചി", "ആലുവ", "തൃശ്ശൂർ"]\nഎതിരായ (i = 0; i < length(സ്റ്റോപ്പുകൾ); i++) {\n  കാണിക്കുക(സ്റ്റോപ്പുകൾ[i])\n}\n',
    expected: ['കൊച്ചി', 'ആലുവ', 'തൃശ്ശൂർ'],
  },
  {
    title: 'Even seats only',
    task: 'Show the even numbers from 2 to 10.',
    hint: 'i % 2 == 0 is true for an even number. Or count up in twos.',
    starter: '',
    solution: 'എതിരായ (i = 1; i <= 10; i++) {\n  എങ്കിൽ (i % 2 == 0) {\n    കാണിക്കുക(i)\n  }\n}\n',
    expected: ['2', '4', '6', '8', '10'],
  },
  {
    title: 'Add up the day',
    task: 'The bus made 120, 95 and 140 rupees on three trips. Show the total.',
    hint: 'Add the three numbers and show the answer.',
    starter: 'ഒന്ന് = 120\nരണ്ട് = 95\nമൂന്ന് = 140\n',
    solution: 'ഒന്ന് = 120\nരണ്ട് = 95\nമൂന്ന് = 140\nകാണിക്കുക(ഒന്ന് + രണ്ട് + മൂന്ന്)\n',
    expected: ['355'],
  },
  {
    title: 'Ticket and seat',
    task: 'Show "കയറാം" only if there is a ticket and a seat. Otherwise show "കാത്തിരിക്കൂ".',
    hint: 'കൂടെ joins two things that must both be true.',
    starter: 'ടിക്കറ്റ് = സത്യം\nസീറ്റ് = സത്യം\n',
    solution: 'ടിക്കറ്റ് = സത്യം\nസീറ്റ് = സത്യം\nഎങ്കിൽ (ടിക്കറ്റ് കൂടെ സീറ്റ്) {\n  കാണിക്കുക("കയറാം")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("കാത്തിരിക്കൂ")\n}\n',
    expected: ['കയറാം'],
  },
];

/** The same trip for everyone on a given day, a new one the next. */
export const tripFor = (day: string): Trip => TRIPS[((dayNumber(day) % TRIPS.length) + TRIPS.length) % TRIPS.length];

export const tripPasses = (trip: Trip, output: string[]) =>
  output.length === trip.expected.length && output.every((line, i) => line.trim() === trip.expected[i]);

// What is saved, beyond the progress the lessons and games keep themselves.
interface Saved {
  noHint?: boolean;
  loop?: boolean;
  runs?: number;
  trips?: string[];
  owned?: string[];
  paint?: string;
  /** Stickers and rank already announced. */
  seen?: string[];
  rank?: number;
}

const list = (key: string) => (storage.get(key) ?? '').split(',').filter(Boolean);

function json<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(storage.get(key) ?? '') ?? fallback;
  } catch {
    return fallback;
  }
}

export const readSaved = (): Saved => json<Saved>('pass', {});

/** Changes what is saved and tells the page. */
export function save(change: (saved: Saved) => Saved): void {
  storage.set('pass', JSON.stringify(change(readSaved())));
  announce();
}

export function readPass(): PassState {
  const saved = readSaved();
  const times = WORD_ROUNDS.map((round) => Number(storage.get(bestTimeKey(round.id)))).filter((time) => time > 0);
  const known = PAINTS.map((paint) => paint.id);
  return {
    lessons: list('done').filter((id) => LESSONS.some((l) => l.id === id)),
    roads: list('drive').filter((id) => DRIVE_LEVELS.some((l) => l.id === id)),
    puzzles: list('order').filter((id) => ORDER_PUZZLES.some((p) => p.id === id)),
    guesses: list('guess').filter((id) => GUESS_ROUNDS.some((r) => r.id === id)),
    words: list('words').filter((id) => WORD_ROUNDS.some((r) => r.id === id)),
    repairs: list('breakdown').filter((id) => BREAKDOWNS.some((b) => b.id === id)),
    stars: json<Record<string, number>>('stars', {}),
    bestWords: times.length ? Math.min(...times) : undefined,
    noHint: saved.noHint === true,
    loop: saved.loop === true,
    runs: saved.runs ?? 0,
    trips: saved.trips ?? [],
    owned: ['red'].concat((saved.owned ?? []).filter((id) => id !== 'red' && known.indexOf(id) !== -1)),
    paint: known.indexOf(saved.paint ?? '') === -1 ? 'red' : (saved.paint as string),
  };
}

/** Keeps the best stars a road has had. */
export function saveStars(road: string, stars: number): void {
  const all = json<Record<string, number>>('stars', {});
  if ((all[road] ?? 0) >= stars) return;
  storage.set('stars', JSON.stringify({ ...all, [road]: stars }));
  announce();
}

/** Notes what a finished run showed it can do. */
export function noteRun(concepts: string[], where: 'lesson' | 'playground' | 'trip'): void {
  const looped = concepts.indexOf('while') !== -1 || concepts.indexOf('for') !== -1;
  const saved = readSaved();
  if (where !== 'playground' && (!looped || saved.loop)) return;
  save((s) => ({ ...s, loop: s.loop || looped, runs: (s.runs ?? 0) + (where === 'playground' ? 1 : 0) }));
}

export const noteNoHint = () => {
  if (!readSaved().noHint) save((s) => ({ ...s, noHint: true }));
};

export function finishTrip(day: string): void {
  if ((readSaved().trips ?? []).indexOf(day) === -1) save((s) => ({ ...s, trips: (s.trips ?? []).concat(day) }));
}

/** Buys a paint if the wallet covers it, and puts it on the bus. */
export function paintBus(id: string): boolean {
  const state = readPass();
  const paint = PAINTS.find((p) => p.id === id);
  if (!paint) return false;
  const owned = state.owned.indexOf(id) !== -1;
  if (!owned && wallet(state) < paint.price) return false;
  save((s) => ({ ...s, paint: id, owned: owned ? s.owned : (s.owned ?? []).concat(id) }));
  return true;
}
