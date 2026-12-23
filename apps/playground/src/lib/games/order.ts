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
  {
    id: 'rain',
    ml: 'മഴയോ അവധിയോ',
    en: 'Rain or holiday',
    goal: 'Stay home if it is raining or it is Sunday. One line is not needed.',
    lines: [
      'മഴ = സത്യം',
      'ഞായർ = തെറ്റ്',
      'എങ്കിൽ (മഴ അഥവാ ഞായർ) {',
      'കാണിക്കുക("വീട്ടിലിരിക്കാം")',
      '}',
    ],
    extra: [
      'എങ്കിൽ (മഴ കൂടെ ഞായർ) {',
    ],
    expected: [
      'വീട്ടിലിരിക്കാം',
    ],
  },
  {
    id: 'stops',
    ml: 'സ്റ്റോപ്പുകൾ',
    en: 'Every stop',
    goal: 'Call out each stop in the list, then say it is the end.',
    lines: [
      'സ്ഥലം = ["ആലുവ", "കളമശ്ശേരി", "ഇടപ്പള്ളി"]',
      'എതിരായ (i = 0; i < length(സ്ഥലം); i++) {',
      'കാണിക്കുക(സ്ഥലം[i])',
      '}',
      'കാണിക്കുക("യാത്ര കഴിഞ്ഞു")',
    ],
    expected: [
      'ആലുവ',
      'കളമശ്ശേരി',
      'ഇടപ്പള്ളി',
      'യാത്ര കഴിഞ്ഞു',
    ],
  },
  {
    id: 'even',
    ml: 'ഇരട്ട സംഖ്യ',
    en: 'Even numbers only',
    goal: 'Go from 1 to 6, but skip the odd numbers.',
    lines: [
      'എതിരായ (i = 1; i <= 6; i++) {',
      'എങ്കിൽ (i % 2 == 1) {',
      'തുടരുക',
      '}',
      'കാണിക്കുക(i)',
      '}',
    ],
    expected: [
      '2',
      '4',
      '6',
    ],
  },
  {
    id: 'wait',
    ml: 'ബസ് കാത്ത്',
    en: 'Waiting for bus 9',
    goal: 'Keep waiting until bus 9 comes, then stop looking.',
    lines: [
      'ബസുകൾ = [5, 9, 14]',
      'എതിരായ (i = 0; i < 3; i++) {',
      'എങ്കിൽ (ബസുകൾ[i] == 9) {',
      'കാണിക്കുക("ബസ് വന്നു")',
      'നിർത്തുക',
      '}',
      'കാണിക്കുക("കാത്തിരിക്കൂ")',
      '}',
    ],
    expected: [
      'കാത്തിരിക്കൂ',
      'ബസ് വന്നു',
    ],
  },
  {
    id: 'biggest',
    ml: 'ഏറ്റവും വലുത്',
    en: 'The biggest one',
    goal: 'Find the biggest number in the list.',
    lines: [
      'പട്ടിക = [12, 40, 25]',
      'വലുത് = 0',
      'എതിരായ (i = 0; i < length(പട്ടിക); i++) {',
      'എങ്കിൽ (പട്ടിക[i] > വലുത്) {',
      'വലുത് = പട്ടിക[i]',
      '}',
      '}',
      'കാണിക്കുക(വലുത്)',
    ],
    expected: [
      '40',
    ],
  },
  {
    id: 'meter',
    ml: 'നിരക്ക്',
    en: 'The fare meter',
    goal: 'The first 2 kilometres cost 10 rupees, and each one after costs 2 more. Show the fare for 12.',
    lines: [
      'ഫങ്ക്ഷൻ നിരക്ക്(km) {',
      'എങ്കിൽ (km <= 2) {',
      'മടങ്ങി 10',
      '}',
      'മടങ്ങി 10 + (km - 2) * 2',
      '}',
      'കാണിക്കുക(നിരക്ക്(12))',
    ],
    expected: [
      '30',
    ],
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
