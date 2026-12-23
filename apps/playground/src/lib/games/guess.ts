/** What will it show? Read a program and choose its output. */
export interface GuessQuestion {
  code: string;
  answer: string;
  wrong: [string, string, string];
  why: string;
}

export const GUESS_QUESTIONS: GuessQuestion[] = [
  {
    code: 'കാണിക്കുക("2 + 3")',
    answer: '2 + 3',
    wrong: ['5', '"2 + 3"', '23'],
    why: 'Quote marks make it text, so nothing is added up.',
  },
  {
    code: 'a = 5\nb = a\na = 9\nകാണിക്കുക(b)',
    answer: '5',
    wrong: ['9', '14', 'a'],
    why: 'b took the value a had at that moment. Changing a later does not touch b.',
  },
  {
    code: 'കാണിക്കുക(2 + 3 * 4)',
    answer: '14',
    wrong: ['20', '24', '9'],
    why: 'Multiplying happens before adding: 3 * 4 is 12, plus 2.',
  },
  {
    code: 'മഴ = സത്യം\nഎങ്കിൽ (അല്ല മഴ) {\n  കാണിക്കുക("നടക്കാം")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("ബസ്")\n}',
    answer: 'ബസ്',
    wrong: ['നടക്കാം', 'സത്യം', 'തെറ്റ്'],
    why: 'അല്ല turns true into false, so the അല്ലെങ്കിൽ block runs.',
  },
  {
    code: 'കാണിക്കുക(17 % 5)',
    answer: '2',
    wrong: ['3', '3.4', '12'],
    why: '% gives what is left over. 5 goes into 17 three times, with 2 left.',
  },
  {
    code: 'n = 1\nഎന്ത് (n < 20) {\n  n = n * 3\n}\nകാണിക്കുക(n)',
    answer: '27',
    wrong: ['9', '20', '18'],
    why: 'n goes 1, 3, 9, 27. The loop only stops once n is no longer below 20.',
  },
  {
    code: 'നിറം = ["ചുവപ്പ്", "മഞ്ഞ", "പച്ച"]\nകാണിക്കുക(നിറം[1])',
    answer: 'മഞ്ഞ',
    wrong: ['ചുവപ്പ്', 'പച്ച', '1'],
    why: 'Lists count from 0, so [1] is the second item.',
  },
  {
    code: 'x = 0\nഎതിരായ (i = 1; i <= 4; i++) {\n  x = x + i\n}\nകാണിക്കുക(x)',
    answer: '10',
    wrong: ['4', '6', '24'],
    why: 'It adds 1 + 2 + 3 + 4.',
  },
  {
    code: 'ഫങ്ക്ഷൻ f(n) {\n  മടങ്ങി n + 1\n}\nകാണിക്കുക(f(f(5)))',
    answer: '7',
    wrong: ['6', '5', '12'],
    why: 'The inner f(5) gives 6, and the outer f adds one more.',
  },
  {
    code: 'x = 0\nഎതിരായ (i = 1; i <= 5; i++) {\n  എങ്കിൽ (i == 3) {\n    തുടരുക\n  }\n  x = x + 1\n}\nകാണിക്കുക(x)',
    answer: '4',
    wrong: ['5', '2', '3'],
    why: 'തുടരുക skips the rest of the turn when i is 3, so x goes up four times.',
  },
];
