import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { Compiler } from './index.js';

const read = (path: string) =>
  readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf-8');

describe('documented examples compile', () => {
  it.each(['README.md', 'docs/SYNTAX.md'])('%s', (path) => {
    const blocks = [...read(path).matchAll(/```ml\n([\s\S]*?)```/g)]
      .map((m) => m[1])
      // The logical operators block lists the words rather than a program.
      .filter((code) => !code.includes('(and)'));
    expect(blocks.length).toBeGreaterThan(0);
    for (const code of blocks) {
      const result = new Compiler().compile(code);
      expect(result.error, code).toBeUndefined();
    }
  });

  it('examples/*.ml', () => {
    const folder = new URL('../../../examples/', import.meta.url);
    for (const file of readdirSync(folder).filter((f) => f.endsWith('.ml'))) {
      const result = new Compiler().compile(read(`examples/${file}`));
      expect(result.error, file).toBeUndefined();
    }
  });
});
