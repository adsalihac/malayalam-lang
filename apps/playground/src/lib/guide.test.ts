import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Compiler } from '@malayalamlang/core';
import { parseGuide } from './guide';

const sections = parseGuide(readFileSync('../../docs/SYNTAX.md', 'utf8'));

describe('parseGuide', () => {
  it('makes a section for each part of the language', () => {
    expect(sections.map((s) => s.id)).toEqual([
      'variables', 'data-types', 'operators', 'control-flow', 'functions', 'loops',
      'built-in-functions', 'complete-examples', 'comments',
    ]);
  });

  it('keeps headings, text and code apart', () => {
    expect(sections[0].blocks.slice(0, 3)).toEqual([
      { type: 'text', text: 'Variables store data values. Use assignment syntax:' },
      { type: 'heading', level: 3, text: 'Malayalam Unicode' },
      { type: 'code', code: 'പേര് = "നാരായണൻ"\nപ്രായം = 25\nഉയരം = 5.8' },
    ]);
  });

  it('joins a paragraph that is wrapped over several lines', () => {
    const wrapped = sections[0].blocks.filter((b) => b.type === 'text').pop();
    expect(wrapped?.text).toMatch(/^The first assignment .* stays in that function\.$/);
  });

  it('leaves nothing empty', () => {
    sections.forEach((section) => {
      expect(section.blocks.length).toBeGreaterThan(0);
      section.blocks.forEach((block) => expect(block.type === 'code' ? block.code : block.text).toBeTruthy());
    });
  });

  it('holds complete examples that compile', () => {
    const examples = sections.find((s) => s.id === 'complete-examples')?.blocks ?? [];
    examples.forEach((block) => {
      if (block.type === 'code') expect(new Compiler().compile(block.code).success).toBe(true);
    });
  });
});
