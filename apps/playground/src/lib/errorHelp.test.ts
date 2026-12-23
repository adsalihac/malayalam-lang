import { expect, it } from 'vitest';
import { Compiler } from '../../../../packages/core/src/index';
import { explainCompileError, explainRuntimeError } from './errorHelp';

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

const fixOf = (source: string) => {
  const problem = explainCompileError(new Compiler().compile(source), source);
  return problem.fix && [problem.fix.label, problem.fix.code];
};

it('offers to put in a missing bracket or quote mark', () => {
  expect(fixOf('കാണിക്കുക("ഹലോ"')).toEqual(['Add the missing )', 'കാണിക്കുക("ഹലോ")']);
  expect(fixOf('കാണിക്കുക("ഹലോ"\nx = 1')).toEqual(['Add the missing )', 'കാണിക്കുക("ഹലോ")\nx = 1']);
  expect(fixOf('എങ്കിൽ (x > 1 {\n  കാണിക്കുക(x)\n}')).toEqual(['Add the missing )', 'എങ്കിൽ (x > 1) {\n  കാണിക്കുക(x)\n}']);
  expect(fixOf('എന്ത് (x > 1) {\n  x = x - 1\n')).toEqual(['Add the missing }', 'എന്ത് (x > 1) {\n  x = x - 1\n}\n']);
  expect(fixOf('കാണിക്കുക("ഹലോ)')).toEqual(['Add the closing "', 'കാണിക്കുക("ഹലോ)"']);
  expect(fixOf('x = [1, 2')).toEqual(['Add the missing ]', 'x = [1, 2]']);
});

it('every fix it offers leaves a program that reads further', () => {
  for (const source of ['എങ്കിൽ x > 1) {\n}', 'ഫങ്ക്ഷൻ a( {\n}', 'കാണിക്കുക(1 2)', 'x = (1 + 2', 'x = +']) {
    const fix = fixOf(source);
    if (fix) expect(new Compiler().compile(fix[1]).details?.line ?? 99).toBeGreaterThanOrEqual(1);
  }
  expect(fixOf('x = +')).toBeUndefined();
});
