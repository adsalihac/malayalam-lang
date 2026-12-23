import { describe, expect, it } from 'vitest';
import { Compiler } from '../../../../../packages/core/src/index';
import { convertScript } from '../../../../../packages/core/src/index';
import { COMMANDS, countLines, CRASH, cutEndless, DRIVE_LEVELS, driveWorld, judge, readDrive, type DriveLevel } from './drive';
import { BREAKDOWNS, expectedOf, repaired, shows } from './breakdown';
import { GUESS_QUESTIONS } from './guess';
import { ORDER_PUZZLES, toProgram } from './order';

function run(source: string, wrap = (js: string) => js): { printed: string[]; error?: string } {
  const { code, error } = new Compiler().compile(source);
  if (!code) throw new Error(error);
  const printed: string[] = [];
  const print = (...args: unknown[]) => printed.push(args.map(String).join(' '));
  try {
    new Function('console', wrap(code))({ log: print, info: print });
  } catch (e) {
    return { printed, error: (e as Error).message };
  }
  return { printed };
}

const drive = (level: DriveLevel, code: string) => {
  const { printed, error } = run(code, driveWorld(level).wrap);
  const { steps } = readDrive(printed);
  return { steps, error, outcome: judge(level, steps) };
};

describe('drive the bus', () => {
  it('cuts an endless loop to two laps, and leaves other trips alone', () => {
    const spin = drive(DRIVE_LEVELS[0], 'എന്ത് (സത്യം) {\n  ഇടത്തോട്ട്()\n}');
    expect(cutEndless(spin.steps)).toHaveLength(8);
    DRIVE_LEVELS.forEach((level) => {
      expect(cutEndless(drive(level, level.solution).steps)).toBeUndefined();
      const { steps } = drive(level, level.starter);
      expect((cutEndless(steps) ?? []).length).toBeLessThan(80);
    });
  });

  it.each(DRIVE_LEVELS)('$id can be solved within par, and is not solved already', (level) => {
    expect(drive(level, level.solution)).toMatchObject({ outcome: 'arrived', error: undefined });
    expect(countLines(level.solution)).toBe(level.par);
    expect(drive(level, level.starter).outcome).not.toBe('arrived');
  });

  it('stops at the edge of the road', () => {
    const { outcome, error } = drive(DRIVE_LEVELS[0], 'വലത്തോട്ട്()\nമുന്നോട്ട്()');
    expect(outcome).toBe('crashed');
    expect(error).toBe(CRASH);
  });

  it('runs out of fuel instead of turning forever', () => {
    expect(drive(DRIVE_LEVELS[0], 'എന്ത് (സത്യം) {\n  ഇടത്തോട്ട്()\n}').error).toMatch(/fuel/);
  });

  it('accepts Manglish commands, and names of its own', () => {
    const level = DRIVE_LEVELS[0];
    expect(drive(level, 'munnottu()\nmunnottu()\nmunnottu()').outcome).toBe('arrived');
    expect(drive(level, 'bus = 3\nidathottu = 1\nethiraya (i = 1; i <= bus; i++) {\n  munnottu()\n}').outcome).toBe('arrived');
  });

  it('has command names the language reads as plain names', () => {
    COMMANDS.forEach((c) => expect(convertScript(c.ml, 'manglish')).toBe(c.ml));
  });
});

describe('put the lines in order', () => {
  it.each(ORDER_PUZZLES)('$id works in the order given', (puzzle) => {
    expect(run(toProgram(puzzle.lines))).toEqual({ printed: puzzle.expected });
  });
});

describe('what will it show', () => {
  it.each(GUESS_QUESTIONS)('$answer is right and the only right choice', ({ code, answer, wrong }) => {
    expect(run(code)).toEqual({ printed: [answer] });
    expect(new Set([answer, ...wrong]).size).toBe(4);
  });
});

describe('breakdown', () => {
  it.each(BREAKDOWNS)('$id is broken, and only the first repair fixes it', (bus) => {
    const expected = expectedOf(bus);
    expect(shows(repaired(bus, bus.repairs[0])).ends).toBe(true);
    expect(shows(bus.lines.join('\n')).lines).not.toEqual(expected);
    expect(shows(repaired(bus, bus.repairs[1])).lines).not.toEqual(expected);
    expect(shows(repaired(bus, bus.repairs[2])).lines).not.toEqual(expected);
    expect(bus.lines[bus.bad - 1]).toBeDefined();
    expect(new Set(bus.repairs.concat(bus.lines[bus.bad - 1])).size).toBe(4);
  });
});
