import { describe, expect, it } from 'vitest';
import { Compiler } from '../../../../packages/core/src/index';
import { DRAWINGS, drawWorld, PAPER, readDraw, STROKE_LIMIT } from './draw';

function draw(source: string) {
  const { code, error } = new Compiler().compile(source);
  if (!code) throw new Error(error);
  const lines: { text: string }[] = [];
  const print = (...args: unknown[]) => lines.push({ text: args.map(String).join(' ') });
  let problem: string | undefined;
  try {
    new Function('console', drawWorld.wrap(code))({ log: print, info: print });
  } catch (e) {
    problem = (e as Error).message;
  }
  return { ...readDraw(lines), problem };
}

describe('draw with code', () => {
  it('draws a square back to where it began', () => {
    const { strokes } = draw('എതിരായ (i = 0; i < 4; i++) {\n  മുന്നോട്ട്(100)\n  വലത്തോട്ട്(90)\n}');
    expect(strokes.map((s) => [s.x2, s.y2])).toEqual([[0, -100], [100, -100], [100, 0], [0, 0]]);
    expect(strokes.every((s) => s.drawn)).toBe(true);
  });

  it('jumps without drawing, and takes colours and widths in any spelling', () => {
    const { strokes, printed } = draw('niram("red")\nkanam(8)\nchaaduka(20)\nമുന്നോട്ട്()\nനിറം("നീല")\nപിന്നോട്ട്(10)\nകാണിക്കുക("done")');
    expect(strokes.map((s) => [s.drawn, s.colour, s.width, s.y2])).toEqual([
      [false, '#cf2620', 8, -20],
      [true, '#cf2620', 8, -70],
      [true, '#1f6fa8', 8, -60],
    ]);
    expect(printed.map((l) => l.text)).toEqual(['done']);
  });

  it('keeps what was drawn before a mistake, and says what went wrong', () => {
    const colour = draw('മുന്നോട്ട്(10)\nനിറം("മഴ")');
    expect(colour.strokes).toHaveLength(1);
    expect(colour.problem).toMatch(/no colour called/);
    expect(draw('മുന്നോട്ട്("ദൂരം")').problem).toMatch(/needs a number/);
    const endless = draw('എന്ത് (സത്യം) {\n  മുന്നോട്ട്(1)\n}');
    expect(endless.strokes).toHaveLength(STROKE_LIMIT);
    expect(endless.problem).toMatch(/more than/);
  });

  it.each(DRAWINGS)('$id draws something that fits on the paper', (drawing) => {
    const { strokes, problem } = draw(drawing.code);
    expect(problem).toBeUndefined();
    expect(strokes.filter((s) => s.drawn).length).toBeGreaterThan(3);
    const far = Math.max(...strokes.flatMap((s) => [s.x2, s.y2].map(Math.abs)));
    expect(far).toBeLessThan(PAPER / 2 - 4);
  });
});
