/** Put the lines in order: every line of a program is there, but shuffled. */
export interface OrderPuzzle {
  id: string;
  ml: string;
  en: string;
  goal: string;
  /** The program, in one order that works. */
  lines: string[];
  /** Lines that don't belong. */
  extra?: string[];
  expected: string[];
}

export const ORDER_PUZZLES: OrderPuzzle[] = [
  {
    id: 'hello',
    ml: 'സ്വാഗതം',
    en: 'A greeting',
    goal: 'Greet Anu, then set off.',
    lines: ['പേര് = "അനു"', 'കാണിക്കുക("നമസ്കാരം", പേര്)', 'കാണിക്കുക("യാത്ര തുടങ്ങാം")'],
    expected: ['നമസ്കാരം അനു', 'യാത്ര തുടങ്ങാം'],
  },
  {
    id: 'fare',
    ml: 'ടിക്കറ്റ്',
    en: 'The fare',
    goal: 'Work out the fare for 10 kilometres. One line is not needed.',
    lines: ['ദൂരം = 10', 'നിരക്ക് = 8 + ദൂരം * 2', 'കാണിക്കുക(നിരക്ക്)'],
    extra: ['കാണിക്കുക(ദൂരം)'],
    expected: ['28'],
  },
  {
    id: 'seat',
    ml: 'സീറ്റ്',
    en: 'Is there a seat?',
    goal: 'Two seats are free, so the passenger can board.',
    lines: [
      'സീറ്റ് = 2',
      'എങ്കിൽ (സീറ്റ് > 0) {',
      'കാണിക്കുക("കയറാം")',
      '} അല്ലെങ്കിൽ {',
      'കാണിക്കുക("അടുത്ത ബസ്")',
      '}',
    ],
    expected: ['കയറാം'],
  },
  {
    id: 'countdown',
    ml: 'പുറപ്പെടാം',
    en: 'Countdown',
    goal: 'Count down from 3, then leave.',
    lines: ['n = 3', 'എന്ത് (n > 0) {', 'കാണിക്കുക(n)', 'n = n - 1', '}', 'കാണിക്കുക("വിട്ടു!")'],
    expected: ['3', '2', '1', 'വിട്ടു!'],
  },
  {
    id: 'double',
    ml: 'ഇരട്ടി',
    en: 'Twice as much',
    goal: 'Write a function that doubles a number, and use it on 21. One line is not needed.',
    lines: ['ഫങ്ക്ഷൻ ഇരട്ടി(n) {', 'മടങ്ങി n * 2', '}', 'കാണിക്കുക(ഇരട്ടി(21))'],
    extra: ['മടങ്ങി n + 2'],
    expected: ['42'],
  },
  {
    id: 'total',
    ml: 'ആകെ',
    en: 'Add them up',
    goal: 'Add every number in the list, then show the total once.',
    lines: [
      'പട്ടിക = [4, 8, 15]',
      'ആകെ = 0',
      'എതിരായ (i = 0; i < length(പട്ടിക); i++) {',
      'ആകെ = ആകെ + പട്ടിക[i]',
      '}',
      'കാണിക്കുക(ആകെ)',
    ],
    expected: ['27'],
  },
];

/** Joins lines into a program, indenting whatever sits inside { }. */
export function layOut(lines: string[]): { text: string; depth: number }[] {
  let depth = 0;
  return lines.map((text) => {
    if (text.charAt(0) === '}') depth = Math.max(0, depth - 1);
    const line = { text, depth };
    if (text.charAt(text.length - 1) === '{') depth += 1;
    return line;
  });
}

export function toProgram(lines: string[]): string {
  return layOut(lines)
    .map(({ text, depth }) => '  '.repeat(depth) + text)
    .join('\n');
}
