export interface Lesson {
  id: string;
  /** Stop name on the route. */
  ml: string;
  en: string;
  explain: string;
  /** A short sample shown with the explanation. */
  sample: string;
  /** What is happening at this stop, in a few words. */
  title: string;
  task: string;
  /** A nudge that stops short of the answer. */
  hint: string;
  /** Written on the sign at the bus stop. */
  sign: string;
  starter: string;
  solution: string;
  /** Output that completes the lesson. */
  expected: string[];
  /** Concepts the answer has to use. */
  needs?: string[];
}

export const LESSONS: Lesson[] = [
  {
    id: 'print',
    ml: 'കാണിക്കുക',
    en: 'Show something',
    explain: 'കാണിക്കുക shows whatever you put inside its brackets. Text always goes between quote marks.',
    sample: 'കാണിക്കുക("ഹലോ")',
    title: 'Say hello properly!',
    task: 'Make the program say നമസ്കാരം!',
    hint: 'Change only the word between the quote marks, and keep the marks.',
    sign: 'ഹലോ',
    starter: 'കാണിക്കുക("ഹലോ")\n',
    solution: 'കാണിക്കുക("നമസ്കാരം!")\n',
    expected: ['നമസ്കാരം!'],
  },
  {
    id: 'variables',
    ml: 'പേരുകൾ',
    en: 'Names for values',
    explain: 'Use = to give a value a name. After that, write the name wherever you want the value. Names can be in Malayalam or English.',
    sample: 'പേര് = "മീര"\nകാണിക്കുക(പേര്)',
    title: 'A new destination',
    task: 'The bus now goes to കോഴിക്കോട്. Change the value, not the last line.',
    hint: 'സ്ഥലം is given its value on the first line. Change what is between the quote marks there.',
    sign: 'കോഴിക്കോട്',
    starter: 'സ്ഥലം = "കൊച്ചി"\nകാണിക്കുക(സ്ഥലം)\n',
    solution: 'സ്ഥലം = "കോഴിക്കോട്"\nകാണിക്കുക(സ്ഥലം)\n',
    expected: ['കോഴിക്കോട്'],
  },
  {
    id: 'numbers',
    ml: 'കണക്ക്',
    en: 'Arithmetic',
    explain: 'Numbers need no quote marks. Use + and - to add and subtract, * to multiply and / to divide.',
    sample: 'കാണിക്കുക(5 * 4)',
    title: 'Three tickets, please',
    task: 'Three people each buy a 12 rupee ticket. Show the total using both names.',
    hint: 'Put * between the two names, inside the brackets.',
    sign: '₹12 × 3',
    starter: 'ടിക്കറ്റ് = 12\nആളുകൾ = 3\nകാണിക്കുക(ടിക്കറ്റ്)\n',
    solution: 'ടിക്കറ്റ് = 12\nആളുകൾ = 3\nകാണിക്കുക(ടിക്കറ്റ് * ആളുകൾ)\n',
    expected: ['36'],
  },
  {
    id: 'if',
    ml: 'എങ്കിൽ',
    en: 'If and else',
    explain: 'എങ്കിൽ runs its block only when the condition is true. അല്ലെങ്കിൽ runs when it is not.',
    sample: 'എങ്കിൽ (5 > 3) {\n  കാണിക്കുക("ശരി")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("അല്ല")\n}',
    title: 'No seats left!',
    task: 'Add an അല്ലെങ്കിൽ block that shows അടുത്ത ബസ്.',
    hint: 'After the last }, add അല്ലെങ്കിൽ { and put a കാണിക്കുക line inside it.',
    sign: 'സീറ്റ് = 0',
    starter: 'സീറ്റ് = 0\n\nഎങ്കിൽ (സീറ്റ് > 0) {\n  കാണിക്കുക("കയറാം")\n}\n',
    solution: 'സീറ്റ് = 0\n\nഎങ്കിൽ (സീറ്റ് > 0) {\n  കാണിക്കുക("കയറാം")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("അടുത്ത ബസ്")\n}\n',
    expected: ['അടുത്ത ബസ്'],
    needs: ['if', 'else'],
  },
  {
    id: 'logic',
    ml: 'കൂടെ, അഥവാ',
    en: 'And, or, not',
    explain: 'Join conditions with കൂടെ (both must be true) or അഥവാ (one is enough). അല്ല turns true into false.',
    sample: 'കാണിക്കുക(5 > 3 കൂടെ 2 > 1)',
    title: 'Ticket and seat',
    task: 'A passenger can board only with a ticket and a seat. Fix the condition so this one stays off.',
    hint: 'അഥവാ is happy with just one of the two. Which word needs both?',
    sign: 'സീറ്റ് ഇല്ല',
    starter: 'ടിക്കറ്റ് = സത്യം\nസീറ്റ് = തെറ്റ്\n\nഎങ്കിൽ (ടിക്കറ്റ് അഥവാ സീറ്റ്) {\n  കാണിക്കുക("കയറാം")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("കാത്തിരിക്കൂ")\n}\n',
    solution: 'ടിക്കറ്റ് = സത്യം\nസീറ്റ് = തെറ്റ്\n\nഎങ്കിൽ (ടിക്കറ്റ് കൂടെ സീറ്റ്) {\n  കാണിക്കുക("കയറാം")\n} അല്ലെങ്കിൽ {\n  കാണിക്കുക("കാത്തിരിക്കൂ")\n}\n',
    expected: ['കാത്തിരിക്കൂ'],
    needs: ['and'],
  },
  {
    id: 'while',
    ml: 'എന്ത്',
    en: 'While loops',
    explain: 'എന്ത് repeats its block while the condition stays true. Something inside must change, or it never ends.',
    sample: 'n = 1\nഎന്ത് (n < 4) {\n  കാണിക്കുക(n)\n  n = n + 1\n}',
    title: 'Count us down',
    task: 'Count down 3, 2, 1. This program shows only 3.',
    hint: 'The loop should go on while n is still above 0.',
    sign: '3, 2, 1',
    starter: 'n = 3\nഎന്ത് (n > 2) {\n  കാണിക്കുക(n)\n  n = n - 1\n}\n',
    solution: 'n = 3\nഎന്ത് (n > 0) {\n  കാണിക്കുക(n)\n  n = n - 1\n}\n',
    expected: ['3', '2', '1'],
    needs: ['while'],
  },
  {
    id: 'for',
    ml: 'എതിരായ',
    en: 'For loops',
    explain: 'എതിരായ keeps the whole count on one line: where to start, when to stop, and how to step.',
    sample: 'എതിരായ (i = 1; i <= 3; i++) {\n  കാണിക്കുക(i)\n}',
    title: 'Seven times table',
    task: 'Show the first five answers of the 7 times table, from 7 to 35.',
    hint: 'i counts 1, 2, 3, 4, 5. Multiply it by 7 before you show it.',
    sign: '7 × 5',
    starter: 'എതിരായ (i = 1; i <= 5; i++) {\n  കാണിക്കുക(i)\n}\n',
    solution: 'എതിരായ (i = 1; i <= 5; i++) {\n  കാണിക്കുക(i * 7)\n}\n',
    expected: ['7', '14', '21', '28', '35'],
    needs: ['for'],
  },
  {
    id: 'functions',
    ml: 'ഫങ്ക്ഷൻ',
    en: 'Functions',
    explain: 'A ഫങ്ക്ഷൻ is a set of steps with a name. മടങ്ങി hands the answer back to whoever called it.',
    sample: 'ഫങ്ക്ഷൻ ഇരട്ടി(n) {\n  മടങ്ങി n * 2\n}\nകാണിക്കുക(ഇരട്ടി(4))',
    title: 'Fix the fare meter',
    task: 'The fare is 8 rupees plus 2 for each kilometre. Make നിരക്ക്(10) give 28.',
    hint: 'മടങ്ങി gives back only 8. Add 2 for every ദൂരം.',
    sign: '10 km = ₹28',
    starter: 'ഫങ്ക്ഷൻ നിരക്ക്(ദൂരം) {\n  മടങ്ങി 8\n}\n\nകാണിക്കുക(നിരക്ക്(10))\n',
    solution: 'ഫങ്ക്ഷൻ നിരക്ക്(ദൂരം) {\n  മടങ്ങി 8 + ദൂരം * 2\n}\n\nകാണിക്കുക(നിരക്ക്(10))\n',
    expected: ['28'],
    needs: ['function', 'return'],
  },
  {
    id: 'lists',
    ml: 'പട്ടിക',
    en: 'Lists',
    explain: 'Square brackets hold many values in order. Counting starts at 0, and length() tells you how many there are.',
    sample: 'നിറങ്ങൾ = ["ചുവപ്പ്", "പച്ച"]\nകാണിക്കുക(നിറങ്ങൾ[0])\nകാണിക്കുക(length(നിറങ്ങൾ))',
    title: 'Every stop on the line',
    task: 'Show every stop on its own line, using a loop.',
    hint: 'Count i from 0 while it is less than length(സ്റ്റോപ്പുകൾ), and show സ്റ്റോപ്പുകൾ[i].',
    sign: 'ആലുവ → ഇടപ്പള്ളി',
    starter: 'സ്റ്റോപ്പുകൾ = ["ആലുവ", "കളമശ്ശേരി", "ഇടപ്പള്ളി"]\nകാണിക്കുക(സ്റ്റോപ്പുകൾ[0])\n',
    solution: 'സ്റ്റോപ്പുകൾ = ["ആലുവ", "കളമശ്ശേരി", "ഇടപ്പള്ളി"]\nഎതിരായ (i = 0; i < length(സ്റ്റോപ്പുകൾ); i++) {\n  കാണിക്കുക(സ്റ്റോപ്പുകൾ[i])\n}\n',
    expected: ['ആലുവ', 'കളമശ്ശേരി', 'ഇടപ്പള്ളി'],
  },
  {
    id: 'fizzbuzz',
    ml: 'അവസാന സ്റ്റോപ്പ്',
    en: 'Put it together',
    explain: 'The % sign gives what is left after dividing, so i % 3 == 0 means i divides evenly by 3. Check the strictest condition first.',
    sample: 'എങ്കിൽ (9 % 3 == 0) {\n  കാണിക്കുക("Fizz")\n}',
    title: 'The last stretch',
    task: 'Count from 1 to 15, but show Fizz for multiples of 3, Buzz for multiples of 5, and FizzBuzz for multiples of both.',
    hint: 'A number that divides by both 3 and 5 divides by 15. Ask about that one first.',
    sign: '15',
    starter: 'എതിരായ (i = 1; i <= 15; i++) {\n  എങ്കിൽ (i % 3 == 0) {\n    കാണിക്കുക("Fizz")\n  } അല്ലെങ്കിൽ {\n    കാണിക്കുക(i)\n  }\n}\n',
    solution: 'എതിരായ (i = 1; i <= 15; i++) {\n  എങ്കിൽ (i % 15 == 0) {\n    കാണിക്കുക("FizzBuzz")\n  } അല്ലെങ്കിൽ എങ്കിൽ (i % 3 == 0) {\n    കാണിക്കുക("Fizz")\n  } അല്ലെങ്കിൽ എങ്കിൽ (i % 5 == 0) {\n    കാണിക്കുക("Buzz")\n  } അല്ലെങ്കിൽ {\n    കാണിക്കുക(i)\n  }\n}\n',
    expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
  },
];
