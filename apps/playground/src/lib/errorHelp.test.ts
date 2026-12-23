import { expect, it } from 'vitest';
import { explainRuntimeError } from './errorHelp';

const suggest = (word: string) =>
  explainRuntimeError('ReferenceError', `${word} is not defined`, { success: true }).suggestion;

it('suggests the keyword behind a likely typo', () => {
  expect(suggest('കാണികുക')).toBe('കാണിക്കുക');
  expect(suggest('kanikuka')).toBe('kanikkuka');
});

it('does not guess when nothing is close', () => {
  expect(suggest('total')).toBeUndefined();
  expect(suggest('മഴ')).toBeUndefined();
});
