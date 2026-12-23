import { describe, expect, it } from 'vitest';
import { Compiler } from '../../../../packages/core/src/index';
import { EXAMPLES } from './examples';
import { LESSONS } from './lessons';

function output(source: string): string[] {
  const { code, error } = new Compiler().compile(source);
  if (!code) throw new Error(error);
  const printed: string[] = [];
  // Any question a program asks is answered with 3.
  new Function('console', 'ചോദിക്കുക', code)({
    log: (...args: unknown[]) => printed.push(args.map(String).join(' ')),
  }, () => 3);
  return printed;
}

describe('lessons', () => {
  it.each(LESSONS)('$id can be solved, and is not solved already', (lesson) => {
    expect(output(lesson.solution)).toEqual(lesson.expected);
    expect(output(lesson.starter)).not.toEqual(lesson.expected);
    expect(() => output(lesson.sample)).not.toThrow();
  });
});

describe('examples', () => {
  it.each(EXAMPLES)('$id runs', (example) => {
    expect(output(example.code).length).toBeGreaterThan(0);
  });
});
