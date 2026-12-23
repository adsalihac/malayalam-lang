/** What will it show? Read a program and choose its output. */
export interface GuessQuestion {
  code: string;
  answer: string;
  wrong: [string, string, string];
  why: string;
}

export interface GuessRound {
  id: string;
  en: string;
  questions: GuessQuestion[];
}

export const GUESS_ROUNDS: GuessRound[] = [
  {
    id: 'basics',
    en: 'Basics',
    questions: [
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
        code: 'കാണിക്കുക("ബസ്" + 7)',
        answer: 'ബസ്7',
        wrong: ['ബസ്', '7', 'ബസ് 7'],
        why: 'Adding to text joins the two ends together, with no space between.',
      },
      {
        code: 'കാണിക്കുക(17 % 5)',
        answer: '2',
        wrong: ['3', '3.4', '12'],
        why: '% gives what is left over. 5 goes into 17 three times, with 2 left.',
      },
      {
        code: 'x = 10\nx = x - 4\nകാണിക്കുക(x * 2)',
        answer: '12',
        wrong: ['6', '20', '2'],
        why: 'x becomes 6 first, and then it is doubled.',
      },
      {
        code: 'മഴ = സത്യം\nഎങ്കിൽ (അല്ല മഴ) {\n  കാണിക്കുക("നടക്കാം")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("ബസ്")\n}',
        answer: 'ബസ്',
        wrong: ['നടക്കാം', 'സത്യം', 'തെറ്റ്'],
        why: 'അല്ല turns true into false, so the അല്ലെങ്കിൽ block runs.',
      },
      {
        code: 'മഴ = തെറ്റ്\nകുട = സത്യം\nഎങ്കിൽ (മഴ കൂടെ കുട) {\n  കാണിക്കുക("നനയില്ല")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("വെയിൽ")\n}',
        answer: 'വെയിൽ',
        wrong: ['നനയില്ല', 'സത്യം', 'തെറ്റ്'],
        why: 'കൂടെ needs both to be true, and മഴ is not.',
      },
    ],
  },
  {
    id: 'loops',
    en: 'Loops',
    questions: [
      {
        code: 'n = 1\nഎന്ത് (n < 20) {\n  n = n * 3\n}\nകാണിക്കുക(n)',
        answer: '27',
        wrong: ['9', '20', '18'],
        why: 'n goes 1, 3, 9, 27. The loop only stops once n is no longer below 20.',
      },
      {
        code: 'x = 0\nഎതിരായ (i = 1; i <= 4; i++) {\n  x = x + i\n}\nകാണിക്കുക(x)',
        answer: '10',
        wrong: ['4', '6', '24'],
        why: 'It adds 1 + 2 + 3 + 4.',
      },
      {
        code: 'n = 5\nഎന്ത് (n > 0) {\n  n = n - 2\n}\nകാണിക്കുക(n)',
        answer: '-1',
        wrong: ['0', '1', '5'],
        why: 'n goes 5, 3, 1, -1. At 1 the loop still runs once more.',
      },
      {
        code: 'x = 0\nഎതിരായ (i = 1; i <= 5; i++) {\n  എങ്കിൽ (i == 3) {\n    തുടരുക\n  }\n  x = x + 1\n}\nകാണിക്കുക(x)',
        answer: '4',
        wrong: ['5', '2', '3'],
        why: 'തുടരുക skips the rest of the turn when i is 3, so x goes up four times.',
      },
      {
        code: 'എതിരായ (i = 1; i <= 3; i++) {\n  x = i * 10\n}\nകാണിക്കുക(x)',
        answer: '30',
        wrong: ['60', '10', '20'],
        why: 'x is replaced each time, so only the last value is left.',
      },
      {
        code: 'x = 0\nഎതിരായ (i = 1; i <= 10; i++) {\n  എങ്കിൽ (i == 4) {\n    നിർത്തുക\n  }\n  x = x + 1\n}\nകാണിക്കുക(x)',
        answer: '3',
        wrong: ['4', '9', '10'],
        why: 'നിർത്തുക leaves the loop at once, before x goes up a fourth time.',
      },
      {
        code: 'x = 0\nഎതിരായ (i = 0; i < 3; i++) {\n  എതിരായ (j = 0; j < 4; j++) {\n    x = x + 1\n  }\n}\nകാണിക്കുക(x)',
        answer: '12',
        wrong: ['7', '4', '3'],
        why: 'The inner loop runs 4 times for each of the 3 outer turns.',
      },
      {
        code: 'n = 100\nx = 0\nഎന്ത് (n > 1) {\n  n = n / 10\n  x = x + 1\n}\nകാണിക്കുക(x)',
        answer: '2',
        wrong: ['1', '3', '10'],
        why: 'n goes 100, 10, 1, so the loop runs twice.',
      },
    ],
  },
  {
    id: 'tricky',
    en: 'Tricky',
    questions: [
      {
        code: 'ഫങ്ക്ഷൻ f(n) {\n  മടങ്ങി n + 1\n}\nകാണിക്കുക(f(f(5)))',
        answer: '7',
        wrong: ['6', '5', '12'],
        why: 'The inner f(5) gives 6, and the outer f adds one more.',
      },
      {
        code: 'നിറം = ["ചുവപ്പ്", "മഞ്ഞ", "പച്ച"]\nകാണിക്കുക(നിറം[1])',
        answer: 'മഞ്ഞ',
        wrong: ['ചുവപ്പ്', 'പച്ച', '1'],
        why: 'Lists count from 0, so [1] is the second item.',
      },
      {
        code: 'ഫങ്ക്ഷൻ f(n) {\n  എങ്കിൽ (n > 5) {\n    മടങ്ങി "വലുത്"\n  }\n  മടങ്ങി "ചെറുത്"\n}\nകാണിക്കുക(f(5))',
        answer: 'ചെറുത്',
        wrong: ['വലുത്', '5', 'തെറ്റ്'],
        why: '5 is not more than 5, so the first മടങ്ങി is skipped.',
      },
      {
        code: 'x = 1\nഫങ്ക്ഷൻ f(x) {\n  x = 50\n}\nf(x)\nകാണിക്കുക(x)',
        answer: '1',
        wrong: ['50', '51', 'f'],
        why: 'The x inside the function is its own. The one outside never changes.',
      },
      {
        code: 'a = [2, 4, 6]\na[1] = 9\nകാണിക്കുക(a[0] + a[1])',
        answer: '11',
        wrong: ['6', '13', '8'],
        why: 'a[1] is the second item, so the list becomes 2, 9, 6.',
      },
      {
        code: 'x = 15\nഎങ്കിൽ (x % 3 == 0) {\n  കാണിക്കുക("Fizz")\n} അല്ലെങ്കിൽ എങ്കിൽ (x % 5 == 0) {\n  കാണിക്കുക("Buzz")\n}',
        answer: 'Fizz',
        wrong: ['Buzz', 'FizzBuzz', '15'],
        why: 'Only the first true branch runs, even though 15 also divides by 5.',
      },
      {
        code: 'ഫങ്ക്ഷൻ f(n) {\n  എങ്കിൽ (n == 0) {\n    മടങ്ങി 0\n  }\n  മടങ്ങി n + f(n - 1)\n}\nകാണിക്കുക(f(4))',
        answer: '10',
        wrong: ['4', '24', '0'],
        why: 'The function calls itself: 4 + 3 + 2 + 1 + 0.',
      },
      {
        code: 'a = [3, 1, 2]\nx = 0\nഎതിരായ (i = 0; i < length(a); i++) {\n  x = x * 10 + a[i]\n}\nകാണിക്കുക(x)',
        answer: '312',
        wrong: ['6', '213', '60'],
        why: 'Each turn moves the digits along and adds the next: 3, 31, 312.',
      },
    ],
  },
];

export const GUESS_QUESTIONS = GUESS_ROUNDS.reduce<GuessQuestion[]>((all, round) => all.concat(round.questions), []);
