import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { compile } from './program';
import {
  earned, earnedStickers, longestStreak, PAINTS, rankOf, rankProgress, spent, starsFor, streak,
  STICKERS, tripFor, tripPasses, TRIPS, wallet, type PassState,
} from './pass';

const empty: PassState = {
  lessons: [], roads: [], puzzles: [], guesses: [], words: [], repairs: [], stars: {},
  noHint: false, loop: false, runs: 0, trips: [], owned: ['red'], paint: 'red',
};

describe('fares', () => {
  it('starts at nothing', () => {
    expect(earned(empty)).toBe(0);
    expect(wallet(empty)).toBe(0);
    expect(earnedStickers(empty)).toEqual([]);
  });

  it('adds up lessons, trips and stars', () => {
    const state = { ...empty, lessons: ['print', 'variables'], trips: ['2026-01-01'] };
    expect(earned(state)).toBe(65);
  });

  it('takes paint out of the wallet but not out of the rank', () => {
    const state = { ...empty, lessons: ['print', 'variables', 'numbers', 'if', 'logic', 'while', 'for', 'functions'], owned: ['red', 'blue'] };
    expect(earned(state)).toBe(160);
    expect(spent(state)).toBe(PAINTS[1].price);
    expect(wallet(state)).toBe(10);
  });
});

describe('ranks', () => {
  it('moves up at each threshold', () => {
    expect(rankOf(0).rank.id).toBe('passenger');
    expect(rankOf(199).rank.id).toBe('passenger');
    expect(rankOf(200).rank.id).toBe('conductor');
    expect(rankOf(500).rank.id).toBe('driver');
    expect(rankOf(5000).rank.id).toBe('owner');
    expect(rankOf(5000).next).toBeUndefined();
  });

  it('places the bus along the road', () => {
    expect(rankProgress(0)).toBe(0);
    expect(rankProgress(100)).toBeCloseTo(1 / 6);
    expect(rankProgress(350)).toBeCloseTo(0.5);
    expect(rankProgress(9999)).toBe(1);
  });
});

describe('stars', () => {
  it('gives more for fewer lines', () => {
    expect(starsFor(4, 5)).toBe(3);
    expect(starsFor(5, 5)).toBe(3);
    expect(starsFor(7, 5)).toBe(2);
    expect(starsFor(8, 5)).toBe(1);
  });
});

describe('streaks', () => {
  it('counts days in a row up to today', () => {
    expect(streak(['2026-03-01', '2026-03-02', '2026-03-03'], '2026-03-03')).toBe(3);
  });
  it('holds until the end of the next day', () => {
    expect(streak(['2026-03-01', '2026-03-02'], '2026-03-03')).toBe(2);
    expect(streak(['2026-03-01', '2026-03-02'], '2026-03-04')).toBe(0);
  });
  it('crosses a month end', () => {
    expect(streak(['2026-02-28', '2026-03-01'], '2026-03-01')).toBe(2);
  });
  it('remembers the longest', () => {
    expect(longestStreak(['2026-03-01', '2026-03-02', '2026-03-05'])).toBe(2);
    expect(longestStreak([])).toBe(0);
  });
});

describe('stickers', () => {
  it('have unique ids', () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
  });
  it('are earned one by one', () => {
    const ids = (state: PassState) => earnedStickers(state).map((s) => s.id);
    expect(ids({ ...empty, lessons: ['print'] })).toEqual(['ticket']);
    expect(ids({ ...empty, loop: true, noHint: true })).toEqual(['loop', 'no-hint']);
    expect(ids({ ...empty, bestWords: 31 })).toEqual([]);
    expect(ids({ ...empty, bestWords: 30 })).toEqual(['quick']);
    expect(ids({ ...empty, runs: 10 })).toEqual(['own']);
    expect(ids({ ...empty, owned: ['red', 'green'] })).toEqual(['paint']);
  });
});

describe('daily trips', () => {
  it.each(TRIPS.map((trip) => [trip.title, trip] as const))('%s: the answer passes and the starter does not', (_, trip) => {
    const show = (source: string) => {
      const compiled = compile(source);
      expect(compiled.success).toBe(true);
      const lines: string[] = [];
      vm.runInNewContext(compiled.code ?? '', { console: { log: (...args: unknown[]) => lines.push(args.join(' ')) } });
      return lines;
    };
    expect(tripPasses(trip, show(trip.solution))).toBe(true);
    expect(tripPasses(trip, show(trip.starter))).toBe(false);
  });

  it('changes each day and repeats', () => {
    expect(tripFor('2026-03-01')).not.toBe(tripFor('2026-03-02'));
    expect(tripFor('2026-03-01')).toBe(tripFor('2026-03-11'));
  });
});
