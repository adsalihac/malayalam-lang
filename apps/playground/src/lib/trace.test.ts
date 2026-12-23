import { describe, expect, it } from 'vitest';
import { Compiler } from '@malayalamlang/core';
import { EXAMPLES } from './examples';
import { LESSONS } from './lessons';
import { TRIPS } from './pass';
import { STEP_LIMIT, trace } from './trace';

/** What the compiled JavaScript shows, the way the page runs it. */
function real(source: string): string[] {
  const lines: string[] = [];
  const format = (value: unknown) => {
    if (typeof value !== 'object' || value === null) return String(value);
    return JSON.stringify(value);
  };
  const { code } = new Compiler().compile(source);
  // Every question is answered with 3, and shown with its answer as the page shows it.
  const ask = (question: string) => {
    lines.push(`${question} 3`);
    return 3;
  };
  new Function('console', 'ചോദിക്കുക', code ?? '')({ log: (...args: unknown[]) => lines.push(args.map(format).join(' ')) }, ask);
  return lines;
}

describe('trace', () => {
  const programs = [
    ...LESSONS.flatMap((l) => [l.starter, l.solution, l.sample]),
    ...EXAMPLES.map((e) => e.code),
    ...TRIPS.map((t) => t.solution),
  ];

  it('shows exactly what the real run shows', () => {
    for (const source of programs) {
      const run = trace(source, 5000, ['3', '3', '3']);
      expect(run.problem, source).toBeUndefined();
      expect(run.output, source).toEqual(real(source));
    }
  });

  it('records the line and what changed', () => {
    const run = trace('സീറ്റ് = 3\nസീറ്റ് = സീറ്റ് - 1\nകാണിക്കുക(സീറ്റ്)\n');
    expect(run.steps.map((s) => s.line)).toEqual([1, 2, 3]);
    expect(run.steps[0].carried).toEqual([{ name: 'സീറ്റ്', value: '3', fresh: true }]);
    expect(run.steps[1].carried).toEqual([{ name: 'സീറ്റ്', value: '2', was: '3' }]);
    expect(run.steps[2].shown).toBe(1);
    expect(run.end).toBe('finished');
  });

  it('gives up on a loop that never ends', () => {
    const run = trace('സീറ്റ് = 3\nഎന്ത് (സീറ്റ് > 0) {\n  സീറ്റ് = സീറ്റ് + 1\n}\n');
    expect(run.end).toBe('too-long');
    expect(run.steps).toHaveLength(STEP_LIMIT);
  });

  it('reports a mistake instead of throwing', () => {
    expect(trace('കാണിക്കുക(').end).toBe('failed');
    expect(trace('കാണിക്കുക(ഇല്ല)').problem).toMatch(/not defined/);
  });
});
