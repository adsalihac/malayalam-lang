import { describe, expect, it } from 'vitest';
import { keywordsToSwap, toMalayalam, writesManglish } from './typing';

describe('typing in Manglish', () => {
  it('knows the keywords', () => {
    expect(toMalayalam('enkil')).toBe('എങ്കിൽ');
    expect(toMalayalam('hello')).toBeUndefined();
  });

  const swapped = (line: string, cursor?: number) => keywordsToSwap(line, cursor).map((s) => `${line.slice(s.start, s.end)}>${s.ml}`);

  it('swaps a keyword once it is finished', () => {
    expect(swapped('kanikkuka(', 10)).toEqual(['kanikkuka>കാണിക്കുക']);
    expect(swapped('  enkil ', 8)).toEqual(['enkil>എങ്കിൽ']);
    expect(swapped('enkil (sathyam) ', 16)).toEqual(['enkil>എങ്കിൽ', 'sathyam>സത്യം']);
    expect(swapped('} allenkil {')).toEqual(['allenkil>അല്ലെങ്കിൽ']);
  });

  it('waits while the word is still being typed', () => {
    expect(swapped('enkil', 5)).toEqual([]);
    expect(swapped('enkil (sathyam)', 14)).toEqual(['enkil>എങ്കിൽ']);
  });

  it('leaves other words, text and comments alone', () => {
    expect(swapped('enki ')).toEqual([]);
    expect(swapped('myenkil ')).toEqual([]);
    expect(swapped('കാണിക്കുക("enkil ok") ')).toEqual([]);
    expect(swapped('x = 1 // enkil ')).toEqual([]);
    expect(swapped('പേര്enkil ')).toEqual([]);
  });

  it('notices a program already written in Manglish', () => {
    expect(writesManglish('kanikkuka("hi")')).toBe(true);
    expect(writesManglish('കാണിക്കുക("enkil") // enkil')).toBe(false);
  });
});
