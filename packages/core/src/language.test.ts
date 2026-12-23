import { describe, it, expect } from 'vitest';
import { Compiler, convertScript } from './index.js';

/** Compile, run, and return everything the program printed. */
function run(source: string): unknown[] {
  const result = new Compiler().compile(source);
  if (!result.success) throw new Error(result.error);
  const printed: unknown[] = [];
  new Function('console', result.code!)({
    log: (...args: unknown[]) => printed.push(...args),
  });
  return printed;
}

describe('running programs', () => {
  it('keeps brackets that change the result', () => {
    expect(run('print((2 + 3) * 4)')).toEqual([20]);
    expect(run('print(10 - (5 - 2))')).toEqual([7]);
    expect(run('print(-(2 + 3))')).toEqual([-5]);
    expect(run('print(- -5)')).toEqual([5]);
  });

  it('changes a variable instead of declaring it again', () => {
    expect(run('x = 1\nx = 2\nprint(x)')).toEqual([2]);
    expect(
      run('c = 1\nഎന്ത് (c <= 3) {\n കാണിക്കുക(c)\n c = c + 1\n}')
    ).toEqual([1, 2, 3]);
  });

  it('keeps a variable first set inside a block', () => {
    expect(run('എങ്കിൽ (സത്യം) { x = 5 }\nprint(x)')).toEqual([5]);
    expect(
      run('function f() { if (true) { y = 1 }\n return y }\nprint(f())')
    ).toEqual([1]);
  });

  it('lets a function change an outer variable, but not leak its own', () => {
    expect(
      run('function up() { n = n + 1 }\nn = 0\nup()\nup()\nprint(n)')
    ).toEqual([2]);
    expect(
      run('function f() { own = 1 }\nf()\nprint(typeof own)')
    ).toEqual(['undefined']);
  });

  it('understands and, or, not in both scripts', () => {
    expect(run('കാണിക്കുക(സത്യം കൂടെ അല്ല തെറ്റ്)')).toEqual([true]);
    expect(run('കാണിക്കുക(തെറ്റ് അഥവാ സത്യം)')).toEqual([true]);
    expect(run('കാണിക്കുക(തെറ്റ് അല്ലെങ്കിൽ സത്യം)')).toEqual([true]);
    expect(run('kanikkuka(thett athava alla sathyam)')).toEqual([false]);
    expect(run('print(not (true and false))')).toEqual([true]);
  });

  it('runs lists, indexing and methods', () => {
    expect(
      run('l = [1, 2]\nl.push(3)\nl[0] = 9\nl[1] += 5\nprint(l, l.length, length(l))')
    ).toEqual([[9, 7, 3], 3, 3]);
  });

  it('runs break and continue', () => {
    expect(
      run(`എതിരായ (i = 1; i <= 9; i++) {
        എങ്കിൽ (i == 2) { തുടരുക }
        എങ്കിൽ (i == 4) { നിർത്തുക }
        കാണിക്കുക(i)
      }`)
    ).toEqual([1, 3]);
  });

  it('provides the documented built-ins unless the program defines them', () => {
    expect(run('print(sqrt(16), max(5, 10), toUpperCase("ab"))')).toEqual([4, 10, 'AB']);
    expect(run('print(substring("hello", 0, 2), typeof 5)')).toEqual(['he', 'number']);
    expect(run('function max(a) { return a }\nprint(max(1, 2))')).toEqual([1]);
  });

  it('escapes text safely', () => {
    expect(run(String.raw`print("a\nb \"c\" \\ d")`)).toEqual(['a\nb "c" \\ d']);
  });

  it('accepts undefined, reserved names, and trailing semicolons', () => {
    expect(run('കാണിക്കുക(വിവരണം);;')).toEqual([undefined]);
    expect(run('class = 3; print(class)')).toEqual([3]);
    expect(run('constructor = 4\nprint(constructor)')).toEqual([4]);
  });

  it('treats old and new chillu spellings as the same word', () => {
    expect(run('എങ്കില\u0D4D\u200D (true) { അവന\u0D4D\u200D = 1 }\nprint(അവൻ)')).toEqual([1]);
  });

  it('starts a new statement when a bracket begins a line', () => {
    expect(run('x = 5\n(1)\nprint(x)')).toEqual([5]);
  });
});

describe('errors', () => {
  const failure = (source: string) => new Compiler().compile(source).details;

  it('reports what went wrong and where', () => {
    expect(failure('x = 1\nകാണിക്കുക("a"')).toMatchObject({
      code: 'expected-token', expected: 'COMMA', found: 'EOF', line: 2,
    });
    expect(failure('x = "abc')).toMatchObject({
      code: 'unterminated-string', line: 1, column: 5,
    });
    expect(failure('x = 5 @')).toMatchObject({
      code: 'unexpected-character', found: '@', column: 7,
    });
    expect(failure('5 = x')).toMatchObject({ code: 'invalid-target' });
    expect(failure('}')).toMatchObject({ code: 'unexpected-token' });
  });

  it('rejects break outside a loop', () => {
    expect(failure('നിർത്തുക')).toMatchObject({ code: 'outside-loop' });
    expect(
      failure('എന്ത് (true) { function f() { നിർത്തുക } }')
    ).toMatchObject({ code: 'outside-loop' });
  });
});

describe('convertScript', () => {
  const malayalam = '// എങ്കിൽ\nഎങ്കിൽ (പേര് == "എങ്കിൽ") {\n  കാണിക്കുക(1)  \n}\n';
  const manglish = '// എങ്കിൽ\nenkil (പേര് == "എങ്കിൽ") {\n  kanikkuka(1)  \n}\n';

  it('switches keywords only, in both directions', () => {
    expect(convertScript(malayalam, 'manglish')).toBe(manglish);
    expect(convertScript(manglish, 'malayalam')).toBe(malayalam);
  });
});
