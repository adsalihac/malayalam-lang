import { describe, expect, it } from 'vitest';
import { findAnything } from './find';

const titles = (query: string) => findAnything(query).map((f) => f.title);

describe('findAnything', () => {
  it('finds a word by any of its spellings', () => {
    expect(titles('if')[0]).toBe('എങ്കിൽ');
    expect(titles('enkil')[0]).toBe('എങ്കിൽ');
    expect(titles('എങ്കിൽ')).toContain('എങ്കിൽ');
  });

  it('finds lessons and games', () => {
    expect(titles('loops')).toEqual(['While loops', 'For loops']);
    expect(titles('drive')).toEqual(['Drive the bus']);
    expect(findAnything('syntax')[0].href).toBe('/guide');
  });

  it('sends a word to the lesson that teaches it', () => {
    expect(findAnything('അല്ലെങ്കിൽ')[0].href).toBe('/learn#if');
    expect(findAnything('nirthuka')[0].href).toBe('/play?tab=words');
  });

  it('finds nothing for nonsense, and everything for nothing', () => {
    expect(findAnything('zzz')).toEqual([]);
    expect(findAnything(' ').length).toBe(33);
  });
});
