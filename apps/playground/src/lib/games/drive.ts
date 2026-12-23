import type { World } from '../program';

/**
 * Drive the bus: programs steer a bus along a road on a grid.
 *
 * Maps are drawn with `S` start, `#` road, `P` a passenger on the road, `E` the
 * last stop and `.` grass. The bus always starts facing right.
 */
export interface DriveLevel {
  id: string;
  scene: SceneName;
  ml: string;
  en: string;
  task: string;
  /** A nudge that stops short of the answer. */
  hint: string;
  map: string[];
  starter: string;
  solution: string;
  /** Lines (not counting lone brackets) a tidy answer takes. */
  par: number;
  /** Commands this level introduces or needs. */
  commands: CommandId[];
}

/** The kind of country a road runs through. */
export type SceneName = 'village' | 'beach' | 'backwater' | 'town' | 'hills';

export type CommandId = 'forward' | 'left' | 'right' | 'clear' | 'arrived';

export interface Command {
  id: CommandId;
  ml: string;
  manglish: string;
  en: string;
}

/** What each passenger pays, in rupees. */
export const FARE = 10;

export const COMMANDS: Command[] = [
  { id: 'forward', ml: 'മുന്നോട്ട്', manglish: 'munnottu', en: 'drive one square' },
  { id: 'left', ml: 'ഇടത്തോട്ട്', manglish: 'idathottu', en: 'turn left' },
  { id: 'right', ml: 'വലത്തോട്ട്', manglish: 'valathottu', en: 'turn right' },
  { id: 'clear', ml: 'വഴിയുണ്ടോ', manglish: 'vazhiyundo', en: 'is there road ahead?' },
  { id: 'arrived', ml: 'എത്തിയോ', manglish: 'ethiyo', en: 'is this the last stop?' },
];

/** One thing the bus did. */
export interface DriveStep {
  x: number;
  y: number;
  /** Quarter turns from facing right. Keeps counting, so turns animate the short way. */
  turn: number;
  /** Passengers on board, as `x,y` of where they were waiting. */
  riders: string[];
  /** Set when the bus left the road; x and y are where it left from. */
  crashed?: boolean;
}

const STEP_MARK = '\u0001';
export const CRASH = 'bus-crash';
const MOVE_LIMIT = 400;

/**
 * The bus itself. Its source is sent into the worker with the program, so it
 * must not use anything from outside its own body.
 */
function createBus(map: string[], report: (step: DriveStep) => void, crash: string, limit: number) {
  let x = 0;
  let y = 0;
  let turn = 0;
  let moves = 0;
  let riders: string[] = [];
  map.forEach((row, rowIndex) => {
    if (row.indexOf('S') !== -1) {
      x = row.indexOf('S');
      y = rowIndex;
    }
  });
  const at = (atX: number, atY: number) => (map[atY] || '')[atX] || '.';
  const ahead = () => {
    const facing = ((turn % 4) + 4) % 4;
    return { x: x + [1, 0, -1, 0][facing], y: y + [0, 1, 0, -1][facing] };
  };
  const act = (change: () => void) => {
    moves += 1;
    if (moves > limit) throw new Error('The bus ran out of fuel after ' + limit + ' moves. Check that your loop can end.');
    change();
    report({ x, y, turn, riders });
  };
  return {
    forward: () => {
      const next = ahead();
      if (at(next.x, next.y) === '.') {
        report({ x, y, turn, riders, crashed: true });
        throw new Error(crash);
      }
      act(() => {
        x = next.x;
        y = next.y;
        const place = x + ',' + y;
        if (at(x, y) === 'P' && riders.indexOf(place) === -1) riders = riders.concat(place);
      });
    },
    left: () => act(() => { turn -= 1; }),
    right: () => act(() => { turn += 1; }),
    clear: () => at(ahead().x, ahead().y) !== '.',
    arrived: () => at(x, y) === 'E',
  };
}

export function driveWorld(level: DriveLevel): World {
  const names = COMMANDS.map((c) => `const ${c.ml} = bus.${c.id}, ${c.manglish} = bus.${c.id};`).join('\n');
  return {
    words: COMMANDS.reduce<string[]>((all, c) => all.concat(c.ml, c.manglish), []),
    // The program gets its own function, so it may reuse any of these names.
    wrap: (js) => `
const bus = (${createBus.toString()})(
  ${JSON.stringify(level.map)},
  (step) => console.info(${JSON.stringify(STEP_MARK)} + JSON.stringify(step)),
  ${JSON.stringify(CRASH)},
  ${MOVE_LIMIT}
);
${names}
(() => {
${js}
})();`,
  };
}

/** Splits what a run printed into the bus's steps and the program's own lines. */
export function readDrive(lines: string[]): { steps: DriveStep[]; printed: string[] } {
  const steps: DriveStep[] = [];
  const printed: string[] = [];
  lines.forEach((line) => {
    if (line.charAt(0) === STEP_MARK) steps.push(JSON.parse(line.slice(1)) as DriveStep);
    else printed.push(line);
  });
  return { steps, printed };
}

export function find(map: string[], mark: string): { x: number; y: number }[] {
  const found: { x: number; y: number }[] = [];
  map.forEach((row, y) => row.split('').forEach((cell, x) => cell === mark && found.push({ x, y })));
  return found;
}

export function startOf(level: DriveLevel): DriveStep {
  return { ...find(level.map, 'S')[0], turn: 0, riders: [] };
}

/**
 * Cuts an endless trip down to two laps of the part that repeats, or returns
 * undefined if the bus did not run out of moves.
 */
export function cutEndless(steps: DriveStep[]): DriveStep[] | undefined {
  if (steps.length < MOVE_LIMIT) return undefined;
  const key = (s: DriveStep) => [s.x, s.y, ((s.turn % 4) + 4) % 4, s.riders.length].join();
  const keys = steps.map(key);
  const end = keys.length;
  for (let lap = 1; lap * 2 <= end; lap++) {
    let from = end - lap;
    while (from > 0 && keys[from - 1] === keys[from - 1 + lap]) from -= 1;
    // At least two whole laps have to match.
    if (end - from >= lap * 2) return steps.slice(0, from + lap * 2);
  }
  return steps.slice(0, 60);
}

export type DriveOutcome = 'arrived' | 'crashed' | 'missed-riders' | 'not-there' | 'did-not-move';

export function judge(level: DriveLevel, steps: DriveStep[]): DriveOutcome {
  const last = steps[steps.length - 1];
  if (!last) return 'did-not-move';
  if (last.crashed) return 'crashed';
  const stop = find(level.map, 'E')[0];
  if (last.x !== stop.x || last.y !== stop.y) return 'not-there';
  return last.riders.length === find(level.map, 'P').length ? 'arrived' : 'missed-riders';
}

/** The road shown on the home and games pages. */
export const showcaseLevel = (): DriveLevel => DRIVE_LEVELS.find((l) => l.id === 'look') ?? DRIVE_LEVELS[0];

export function countLines(code: string): number {
  return code.split('\n').filter((line) => /[^\s{}()]/.test(line.replace(/\/\/.*/, ''))).length;
}

export const DRIVE_LEVELS: DriveLevel[] = [
  {
    id: 'start',
    scene: 'village',
    ml: 'ആദ്യ യാത്ര',
    en: 'First trip',
    task: 'Each മുന്നോട്ട്() drives the bus one square. Get it to the last stop.',
    hint: 'Count the squares between the bus and the last stop. You need one മുന്നോട്ട്() for each.',
    map: ['.....', 'S##E.', '.....'],
    starter: 'മുന്നോട്ട്()\n',
    solution: 'മുന്നോട്ട്()\nമുന്നോട്ട്()\nമുന്നോട്ട്()\n',
    par: 3,
    commands: ['forward'],
  },
  {
    id: 'turn',
    scene: 'backwater',
    ml: 'വളവ്',
    en: 'Round the corner',
    task: 'The road bends. Turn with വലത്തോട്ട്(), pick up the passenger, and carry on to the stop.',
    hint: 'After two squares, turn right, drive two more, then turn left for the last one.',
    map: ['S#P..', '..#..', '..#E.'],
    starter: 'മുന്നോട്ട്()\nമുന്നോട്ട്()\n',
    solution: 'മുന്നോട്ട്()\nമുന്നോട്ട്()\nവലത്തോട്ട്()\nമുന്നോട്ട്()\nമുന്നോട്ട്()\nഇടത്തോട്ട്()\nമുന്നോട്ട്()\n',
    par: 7,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'climb',
    scene: 'hills',
    ml: 'കയറ്റം',
    en: 'Up the hill',
    task: 'Left first, then right. Turn with ഇടത്തോട്ട്() to climb, and straighten up at the top.',
    hint: 'A turn does not move the bus. Drive two squares up, then face right again.',
    map: ['..#PE', '..#..', 'S##..'],
    starter: 'മുന്നോട്ട്()\nമുന്നോട്ട്()\nഇടത്തോട്ട്()\n',
    solution: 'മുന്നോട്ട്()\nമുന്നോട്ട്()\nഇടത്തോട്ട്()\nമുന്നോട്ട്()\nമുന്നോട്ട്()\nവലത്തോട്ട്()\nമുന്നോട്ട്()\nമുന്നോട്ട്()\n',
    par: 8,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'repeat',
    scene: 'beach',
    ml: 'നീണ്ട വഴി',
    en: 'The long road',
    task: 'Seven squares is a lot of typing. Put one മുന്നോട്ട്() inside an എതിരായ loop.',
    hint: 'The loop drives as many squares as i counts. Change where it stops counting.',
    map: ['........', 'S##P###E', '........'],
    starter: 'എതിരായ (i = 1; i <= 3; i++) {\n  മുന്നോട്ട്()\n}\n',
    solution: 'എതിരായ (i = 1; i <= 7; i++) {\n  മുന്നോട്ട്()\n}\n',
    par: 2,
    commands: ['forward'],
  },
  {
    id: 'back',
    scene: 'beach',
    ml: 'മറന്നുപോയ ആൾ',
    en: 'Someone left behind',
    task: 'A passenger is waiting behind the bus. Two turns the same way face it backwards.',
    hint: 'Once you have your passenger, turn round the same way and count the squares to the stop.',
    map: ['......', 'P#S##E', '......'],
    starter: 'വലത്തോട്ട്()\nവലത്തോട്ട്()\nഎതിരായ (i = 1; i <= 2; i++) {\n  മുന്നോട്ട്()\n}\n',
    solution: 'വലത്തോട്ട്()\nവലത്തോട്ട്()\nഎതിരായ (i = 1; i <= 2; i++) {\n  മുന്നോട്ട്()\n}\nവലത്തോട്ട്()\nവലത്തോട്ട്()\nഎതിരായ (i = 1; i <= 5; i++) {\n  മുന്നോട്ട്()\n}\n',
    par: 8,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'stairs',
    scene: 'village',
    ml: 'പടികൾ',
    en: 'Down the steps',
    task: 'This road repeats itself. Find the pattern and loop over it.',
    hint: 'Each step is: forward, right, forward, left. Put those four in a loop and count the steps.',
    map: ['S#....', '.##...', '..#P..', '...##.', '....##', '.....E'],
    starter: 'മുന്നോട്ട്()\nവലത്തോട്ട്()\nമുന്നോട്ട്()\n',
    solution: 'എതിരായ (i = 1; i <= 5; i++) {\n  മുന്നോട്ട്()\n  വലത്തോട്ട്()\n  മുന്നോട്ട്()\n  ഇടത്തോട്ട്()\n}\n',
    par: 5,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'square',
    scene: 'town',
    ml: 'ഒരു ചുറ്റ്',
    en: 'Round the block',
    task: 'Three sides, all the same length. Put a loop inside a loop: one for the sides, one for the squares.',
    hint: 'The inner loop only drives. The turn comes after it, still inside the outer loop.',
    map: ['S##P', '...#', '...#', 'E#P#'],
    starter: 'എതിരായ (n = 1; n <= 3; n++) {\n  മുന്നോട്ട്()\n  വലത്തോട്ട്()\n}\n',
    solution: 'എതിരായ (n = 1; n <= 3; n++) {\n  എതിരായ (i = 1; i <= 3; i++) {\n    മുന്നോട്ട്()\n  }\n  വലത്തോട്ട്()\n}\n',
    par: 4,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'grow',
    scene: 'village',
    ml: 'വളരുന്ന വഴി',
    en: 'Longer each time',
    task: 'The sides are 1, 2, 3, 4 and 5 squares long. Let the inner loop count up to n.',
    hint: 'Each side is one square longer than the last, just as n is. Swap the 2 for n.',
    map: ['###P#E', '#.....', '#.S#..', '#..#..', '##P#..'],
    starter: 'എതിരായ (n = 1; n <= 5; n++) {\n  എതിരായ (i = 1; i <= 2; i++) {\n    മുന്നോട്ട്()\n  }\n  വലത്തോട്ട്()\n}\n',
    solution: 'എതിരായ (n = 1; n <= 5; n++) {\n  എതിരായ (i = 1; i <= n; i++) {\n    മുന്നോട്ട്()\n  }\n  വലത്തോട്ട്()\n}\n',
    par: 4,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'look',
    scene: 'backwater',
    ml: 'വഴിയുണ്ടോ?',
    en: 'Look ahead',
    task: 'Stop counting squares. വഴിയുണ്ടോ() tells you if there is road ahead, so drive while there is.',
    hint: 'The first loop ends at the corner. Turn right there, then use the same loop again.',
    map: ['S##P###', '......#', '......P', '......#', '......E'],
    starter: 'എന്ത് (വഴിയുണ്ടോ()) {\n  മുന്നോട്ട്()\n}\n',
    solution: 'എന്ത് (വഴിയുണ്ടോ()) {\n  മുന്നോട്ട്()\n}\nവലത്തോട്ട്()\nഎന്ത് (വഴിയുണ്ടോ()) {\n  മുന്നോട്ട്()\n}\n',
    par: 5,
    commands: ['forward', 'left', 'right', 'clear'],
  },
  {
    id: 'function',
    scene: 'town',
    ml: 'പുതിയ വാക്ക്',
    en: 'Your own command',
    task: 'പോകൂ() drives until the road ends. Use it with turns to follow every bend.',
    hint: 'The road bends right, right, left, then left. Call പോകൂ() after every turn.',
    map: ['S##P##', '.....#', '.....#', '##P###', '#.....', '#.....', '###P#E'],
    starter: 'ഫങ്ക്ഷൻ പോകൂ() {\n  എന്ത് (വഴിയുണ്ടോ()) {\n    മുന്നോട്ട്()\n  }\n}\n\nപോകൂ()\nവലത്തോട്ട്()\nപോകൂ()\n',
    solution: 'ഫങ്ക്ഷൻ പോകൂ() {\n  എന്ത് (വഴിയുണ്ടോ()) {\n    മുന്നോട്ട്()\n  }\n}\n\nപോകൂ()\nവലത്തോട്ട്()\nപോകൂ()\nവലത്തോട്ട്()\nപോകൂ()\nഇടത്തോട്ട്()\nപോകൂ()\nഇടത്തോട്ട്()\nപോകൂ()\n',
    par: 12,
    commands: ['forward', 'left', 'right', 'clear'],
  },
  {
    id: 'list',
    scene: 'backwater',
    ml: 'യാത്രാ പട്ടിക',
    en: 'The trip sheet',
    task: 'The driver has a list of distances, with a right turn after each. The list is wrong: fix it to match the road.',
    hint: 'Count each stretch of road from the corner before it. There are four, each shorter than the last.',
    map: ['S#P##', '....#', '..E.#', '..P##'],
    starter: 'ദൂരം = [4, 4, 4]\nഎതിരായ (n = 0; n < length(ദൂരം); n++) {\n  എതിരായ (i = 1; i <= ദൂരം[n]; i++) {\n    മുന്നോട്ട്()\n  }\n  വലത്തോട്ട്()\n}\n',
    solution: 'ദൂരം = [4, 3, 2, 1]\nഎതിരായ (n = 0; n < length(ദൂരം); n++) {\n  എതിരായ (i = 1; i <= ദൂരം[n]; i++) {\n    മുന്നോട്ട്()\n  }\n  വലത്തോട്ട്()\n}\n',
    par: 5,
    commands: ['forward', 'left', 'right'],
  },
  {
    id: 'spiral',
    scene: 'hills',
    ml: 'ചുരം',
    en: 'The mountain pass',
    task: 'Let the bus decide. Until എത്തിയോ() is true: drive if there is road ahead, and turn right if there is not.',
    hint: 'Inside the loop, ask എങ്കിൽ (വഴിയുണ്ടോ()). Drive if so, and turn right in the അല്ലെങ്കിൽ block.',
    map: ['S##P###', '......#', '##P##.#', '#...#.#', '#.E##.#', '#.....#', '###P###'],
    starter: 'എന്ത് (അല്ല എത്തിയോ()) {\n  മുന്നോട്ട്()\n}\n',
    solution: 'എന്ത് (അല്ല എത്തിയോ()) {\n  എങ്കിൽ (വഴിയുണ്ടോ()) {\n    മുന്നോട്ട്()\n  } അല്ലെങ്കിൽ {\n    വലത്തോട്ട്()\n  }\n}\n',
    par: 5,
    commands: ['forward', 'left', 'right', 'clear', 'arrived'],
  },
  {
    id: 'choice',
    scene: 'town',
    ml: 'ഇടത്തോ വലത്തോ?',
    en: 'Left or right?',
    task: 'This road bends both ways. When it ends, turn right and look. If that is wrong, turn left twice.',
    hint: 'After turning right, check again. If there is still no road, two left turns face the other way.',
    map: ['S##....', '..#..#E', '..#..P.', '..P###.'],
    starter: 'എന്ത് (അല്ല എത്തിയോ()) {\n  എങ്കിൽ (വഴിയുണ്ടോ()) {\n    മുന്നോട്ട്()\n  } അല്ലെങ്കിൽ {\n    വലത്തോട്ട്()\n  }\n}\n',
    solution: 'എന്ത് (അല്ല എത്തിയോ()) {\n  എങ്കിൽ (വഴിയുണ്ടോ()) {\n    മുന്നോട്ട്()\n  } അല്ലെങ്കിൽ {\n    വലത്തോട്ട്()\n    എങ്കിൽ (അല്ല വഴിയുണ്ടോ()) {\n      ഇടത്തോട്ട്()\n      ഇടത്തോട്ട്()\n    }\n  }\n}\n',
    par: 8,
    commands: ['forward', 'left', 'right', 'clear', 'arrived'],
  },
  {
    id: 'maze',
    scene: 'hills',
    ml: 'വഴിതെറ്റിയോ?',
    en: 'Side roads',
    task: 'People wait down dead ends. Keep to the right: at every square turn right, then turn left until there is road.',
    hint: 'The first thing to do on every square is turn right. That is what is missing.',
    map: ['S######', '..#...#', '..P.P.#', '....#.#', 'E######'],
    starter: 'എന്ത് (അല്ല എത്തിയോ()) {\n  എന്ത് (അല്ല വഴിയുണ്ടോ()) {\n    ഇടത്തോട്ട്()\n  }\n  മുന്നോട്ട്()\n}\n',
    solution: 'എന്ത് (അല്ല എത്തിയോ()) {\n  വലത്തോട്ട്()\n  എന്ത് (അല്ല വഴിയുണ്ടോ()) {\n    ഇടത്തോട്ട്()\n  }\n  മുന്നോട്ട്()\n}\n',
    par: 5,
    commands: ['forward', 'left', 'right', 'clear', 'arrived'],
  },
];
