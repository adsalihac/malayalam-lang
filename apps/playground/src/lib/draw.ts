import type { World } from './program';

/** Draw with code: the commands a program gets, and how its lines come back. */
export interface PenCommand {
  id: 'forward' | 'back' | 'right' | 'left' | 'jump' | 'colour' | 'width';
  ml: string;
  manglish: string;
  en: string;
  /** What to put in the brackets, as an editor snippet and as plain text. */
  args: string;
  sample: string;
}

export const PEN_COMMANDS: PenCommand[] = [
  { id: 'forward', ml: 'മുന്നോട്ട്', manglish: 'munnottu', en: 'draw a line this long', args: '(${1:50})', sample: '(50)' },
  { id: 'back', ml: 'പിന്നോട്ട്', manglish: 'pinnottu', en: 'draw a line backwards', args: '(${1:50})', sample: '(50)' },
  { id: 'right', ml: 'വലത്തോട്ട്', manglish: 'valathottu', en: 'turn right by this many degrees', args: '(${1:90})', sample: '(90)' },
  { id: 'left', ml: 'ഇടത്തോട്ട്', manglish: 'idathottu', en: 'turn left by this many degrees', args: '(${1:90})', sample: '(90)' },
  { id: 'jump', ml: 'ചാടുക', manglish: 'chaaduka', en: 'move without drawing', args: '(${1:50})', sample: '(50)' },
  { id: 'colour', ml: 'നിറം', manglish: 'niram', en: 'change the colour', args: '("${1:ചുവപ്പ്}")', sample: '("ചുവപ്പ്")' },
  { id: 'width', ml: 'കനം', manglish: 'kanam', en: 'change how thick the line is', args: '(${1:6})', sample: '(6)' },
];

/** Colour names in Malayalam, Manglish and English. */
export const COLOURS: { ml: string; names: string[]; hex: string }[] = [
  { ml: 'ചുവപ്പ്', names: ['chuvappu', 'red'], hex: '#cf2620' },
  { ml: 'മഞ്ഞ', names: ['manja', 'yellow'], hex: '#f5b800' },
  { ml: 'പച്ച', names: ['pacha', 'green'], hex: '#2e8b57' },
  { ml: 'നീല', names: ['neela', 'blue'], hex: '#1f6fa8' },
  { ml: 'ഓറഞ്ച്', names: ['orange'], hex: '#f08a24' },
  { ml: 'പിങ്ക്', names: ['pink'], hex: '#e0559a' },
  { ml: 'വയലറ്റ്', names: ['violet', 'purple'], hex: '#7a4bb5' },
  { ml: 'കറുപ്പ്', names: ['karuppu', 'black'], hex: '#10231e' },
  { ml: 'വെള്ള', names: ['vella', 'white'], hex: '#ffffff' },
];

/** One move of the pen. */
export interface Stroke {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  colour: string;
  width: number;
  /** False for a jump, which moves without leaving a line. */
  drawn: boolean;
}

/** The paper is this many units across and down, with 0, 0 in the middle. */
export const PAPER = 400;
export const STROKE_LIMIT = 3000;
const MARK = '\u0002';

type Packed = [number, number, number, number, string, number, number];

/** Runs inside the worker, so it can use nothing from outside itself. */
function createPen(emit: (line: string) => void, colours: Record<string, string>, limit: number) {
  let x = 0;
  let y = 0;
  // Degrees clockwise from pointing up the page.
  let heading = 0;
  let colour = '#10231e';
  let width = 4;
  let count = 0;
  let batch: Packed[] = [];
  const round = (n: number) => Math.round(n * 100) / 100;
  const number = (value: unknown, fallback: number, word: string) => {
    if (value === undefined) return fallback;
    const n = Number(value);
    if (typeof value === 'boolean' || value === null || value === '' || !isFinite(n)) {
      throw new Error(word + ' needs a number in its brackets, like ' + word + '(' + fallback + ').');
    }
    return n;
  };
  const flush = () => {
    if (batch.length) emit(JSON.stringify(batch));
    batch = [];
  };
  const move = (distance: number, drawn: boolean) => {
    if (++count > limit) throw new Error('That is more than ' + limit + ' lines. Check that your loop can end.');
    const angle = (heading * Math.PI) / 180;
    const nx = round(x + Math.sin(angle) * distance);
    const ny = round(y - Math.cos(angle) * distance);
    batch.push([x, y, nx, ny, colour, width, drawn ? 1 : 0]);
    x = nx;
    y = ny;
    if (batch.length >= 50) flush();
  };
  return {
    forward: (n?: unknown) => move(number(n, 50, 'മുന്നോട്ട്'), true),
    back: (n?: unknown) => move(-number(n, 50, 'പിന്നോട്ട്'), true),
    jump: (n?: unknown) => move(number(n, 50, 'ചാടുക'), false),
    right: (n?: unknown) => {
      heading += number(n, 90, 'വലത്തോട്ട്');
    },
    left: (n?: unknown) => {
      heading -= number(n, 90, 'ഇടത്തോട്ട്');
    },
    colour: (name?: unknown) => {
      const hex = colours[String(name).trim().toLowerCase()];
      if (!hex) throw new Error('There is no colour called ‘' + String(name) + '’. Try "ചുവപ്പ്", "മഞ്ഞ", "പച്ച" or "നീല".');
      colour = hex;
    },
    width: (n?: unknown) => {
      width = Math.max(1, Math.min(40, number(n, 4, 'കനം')));
    },
    flush,
  };
}

const COLOUR_TABLE = COLOURS.reduce<Record<string, string>>((all, c) => {
  [c.ml].concat(c.names).forEach((name) => (all[name] = c.hex));
  return all;
}, {});

export const drawWorld: World = {
  words: PEN_COMMANDS.reduce<string[]>((all, c) => all.concat(c.ml, c.manglish), []),
  wrap: (js) => `
const pen = (${createPen.toString()})(
  (line) => console.info(${JSON.stringify(MARK)} + line),
  ${JSON.stringify(COLOUR_TABLE)},
  ${STROKE_LIMIT}
);
${PEN_COMMANDS.map((c) => `const ${c.ml} = pen.${c.id}, ${c.manglish} = pen.${c.id};`).join('\n')}
try {
  (() => {
${js}
  })();
} finally {
  pen.flush();
}`,
};

/** Splits what a run printed into the pen's moves and the program's own lines. */
export function readDraw<Line extends { text: string }>(lines: Line[]): { strokes: Stroke[]; printed: Line[] } {
  const strokes: Stroke[] = [];
  const printed: Line[] = [];
  lines.forEach((line) => {
    if (line.text.charAt(0) !== MARK) {
      printed.push(line);
      return;
    }
    (JSON.parse(line.text.slice(1)) as Packed[]).forEach(([x1, y1, x2, y2, colour, width, drawn]) =>
      strokes.push({ x1, y1, x2, y2, colour, width, drawn: drawn === 1 })
    );
  });
  return { strokes, printed };
}

export interface Drawing {
  id: string;
  label: string;
  description: string;
  code: string;
}

export const DRAWINGS: Drawing[] = [
  {
    id: 'square',
    label: 'Square',
    description: 'Four lines and four turns',
    code: `// ഒരു ചതുരം
എതിരായ (i = 0; i < 4; i++) {
  മുന്നോട്ട്(100)
  വലത്തോട്ട്(90)
}
`,
  },
  {
    id: 'star',
    label: 'Star',
    description: 'Five lines with a sharp turn',
    code: `// ഒരു നക്ഷത്രം
നിറം("മഞ്ഞ")
കനം(6)
ഇടത്തോട്ട്(90)
ചാടുക(80)
വലത്തോട്ട്(180)
എതിരായ (i = 0; i < 5; i++) {
  മുന്നോട്ട്(160)
  വലത്തോട്ട്(144)
}
`,
  },
  {
    id: 'kolam',
    label: 'Kolam',
    description: 'One square, turned again and again',
    code: `// കോലം: ഒരു ചതുരം പലതവണ തിരിച്ച് വരയ്ക്കുന്നു
നിറങ്ങൾ = ["ചുവപ്പ്", "ഓറഞ്ച്", "മഞ്ഞ", "പച്ച", "നീല", "വയലറ്റ്"]

ഫങ്ക്ഷൻ ചതുരം(വലിപ്പം) {
  എതിരായ (i = 0; i < 4; i++) {
    മുന്നോട്ട്(വലിപ്പം)
    വലത്തോട്ട്(90)
  }
}

എതിരായ (n = 0; n < 18; n++) {
  നിറം(നിറങ്ങൾ[n % 6])
  ചതുരം(110)
  വലത്തോട്ട്(20)
}
`,
  },
  {
    id: 'spiral',
    label: 'Spiral',
    description: 'Each line a little longer than the last',
    code: `// ചുരുൾ
നിറം("നീല")
നീളം = 4
എന്ത് (നീളം < 180) {
  മുന്നോട്ട്(നീളം)
  വലത്തോട്ട്(59)
  നീളം = നീളം + 3
}
`,
  },
  {
    id: 'flower',
    label: 'Flower',
    description: 'A function that draws a petal',
    code: `// ഒരു പൂവ്
ഫങ്ക്ഷൻ ഇതൾ() {
  എതിരായ (i = 0; i < 2; i++) {
    എതിരായ (j = 0; j < 12; j++) {
      മുന്നോട്ട്(11)
      വലത്തോട്ട്(6)
    }
    വലത്തോട്ട്(108)
  }
}

നിറം("പിങ്ക്")
കനം(3)
എതിരായ (n = 0; n < 12; n++) {
  ഇതൾ()
  വലത്തോട്ട്(30)
}
`,
  },
];
