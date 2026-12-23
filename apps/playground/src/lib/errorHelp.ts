import { KEYWORDS, type CompileResult, type Token } from '@malayalamlang/core';

/** An error explained for a beginner, in Malayalam and English. */
export interface Problem {
  ml: string;
  en: string;
  line?: number;
  column?: number;
  /** The word to use instead, when the mistake looks like a typo. */
  suggestion?: string;
}

const SYMBOLS: Record<string, string> = {
  LPAREN: '(',
  RPAREN: ')',
  LBRACE: '{',
  RBRACE: '}',
  LBRACKET: '[',
  RBRACKET: ']',
  COMMA: ',',
  SEMICOLON: ';',
};

export function explainCompileError(result: CompileResult, source: string): Problem {
  const error = result.details;
  if (!error) {
    return { ml: 'ഈ കോഡ് വായിക്കാൻ കഴിഞ്ഞില്ല.', en: result.error ?? 'This code could not be read.' };
  }

  // "Missing at the end" is best shown on the last line that has code.
  const atEnd = error.found === 'EOF';
  const lastLine = source.replace(/\s+$/, '').split('\n');
  const place = atEnd
    ? { line: lastLine.length, column: lastLine[lastLine.length - 1].length + 1 }
    : { line: error.line, column: error.column };

  switch (error.code) {
    case 'unterminated-string':
      return { ...place, ml: 'വാചകം അവസാനിക്കുന്നിടത്ത് " വേണം.', en: 'This text is missing its closing quote mark.' };
    case 'unexpected-character':
      return { ...place, ml: `‘${error.found}’ ഇവിടെ ഉപയോഗിക്കാൻ കഴിയില്ല.`, en: `The character ‘${error.found}’ can’t be used here.` };
    case 'invalid-target':
      return { ...place, ml: '= ന്റെ ഇടതുവശത്ത് ഒരു പേര് വേണം.', en: `Put a name on the left of ‘${error.found}’.` };
    case 'outside-loop':
      return { ...place, ml: `‘${error.found}’ ഒരു ലൂപ്പിനുള്ളിൽ മാത്രം ഉപയോഗിക്കുക.`, en: `‘${error.found}’ only works inside a loop.` };
    case 'expected-token': {
      if (error.expected === 'IDENTIFIER') {
        return { ...place, ml: 'ഇവിടെ ഒരു പേര് വേണം.', en: 'A name is needed here.' };
      }
      // Between arguments the parser asks for a comma, but the usual slip is a
      // forgotten closing bracket.
      if (error.expected === 'COMMA') {
        return { ...place, ml: 'ഇവിടെ ) അല്ലെങ്കിൽ , വേണം.', en: 'A closing bracket or a comma is missing here.' };
      }
      const symbol = SYMBOLS[error.expected ?? ''] ?? error.expected;
      return { ...place, ml: `ഇവിടെ ${symbol} വേണം.`, en: `A ${symbol} is missing here.` };
    }
    default:
      return atEnd
        ? { ...place, ml: 'കോഡ് പൂർത്തിയായിട്ടില്ല.', en: 'The code stops before this line is finished.' }
        : { ...place, ml: 'ഈ ഭാഗം ഇവിടെ ചേരില്ല.', en: 'This part doesn’t fit here. Check the line above it too.' };
  }
}

export function explainRuntimeError(
  name: string,
  message: string,
  compiled: CompileResult,
  extraWords: string[] = []
): Problem {
  if (name === 'Timeout') {
    return {
      ml: 'പ്രോഗ്രാം നിൽക്കുന്നില്ല. ലൂപ്പ് എപ്പോഴെങ്കിലും അവസാനിക്കുമോ?',
      en: 'Stopped after 5 seconds. Check that your loop can end.',
    };
  }
  if (message === 'too-much-output') {
    return {
      ml: 'ഔട്ട്പുട്ട് 1000 വരി കടന്നു.',
      en: 'Stopped after 1,000 lines of output. Check that your loop can end.',
    };
  }
  if (/call stack|recursion/i.test(message)) {
    return {
      ml: 'ഫങ്ക്ഷൻ സ്വയം വിളിച്ചുകൊണ്ടേയിരിക്കുന്നു.',
      en: 'A function keeps calling itself and never returns.',
    };
  }

  const tokens = compiled.tokens ?? [];
  const place = (word: string) => {
    const token = tokens.filter((t) => t.value === word)[0];
    return token && { line: token.line, column: token.column };
  };

  const missing = /^(?:Can't find variable: )?(\S+?)(?: is not defined)?$/.exec(message);
  if (name === 'ReferenceError' && missing) {
    const word = missing[1];
    const suggestion = closestWord(word, tokens, extraWords);
    return {
      ...place(word),
      suggestion,
      ml: `‘${word}’ എന്നൊരു പേര് ഇല്ല.`,
      en: `Nothing is named ‘${word}’ yet.`,
    };
  }

  const notFunction = /(\S+) is not a function/.exec(message);
  if (notFunction) {
    const word = notFunction[1];
    return { ...place(word), ml: `‘${word}’ ഒരു ഫങ്ക്ഷൻ അല്ല.`, en: `‘${word}’ is not a function, so it can’t be called with ( ).` };
  }

  return { ml: 'പ്രോഗ്രാം ഓടുന്നതിനിടെ ഒരു തെറ്റ് വന്നു.', en: message };
}

function closestWord(word: string, tokens: Token[], extraWords: string[]): string | undefined {
  const candidates = KEYWORDS.reduce<string[]>((all, k) => all.concat(k.ml, k.manglish), []).concat(
    extraWords,
    tokens.filter((t) => t.type === 'IDENTIFIER').map((t) => t.value)
  );
  // A missed double consonant (ക for ക്ക) already costs two characters.
  const limit = Math.max(1, Math.floor(word.length / 3));
  let best: string | undefined;
  let bestDistance = limit + 1;
  for (const candidate of candidates) {
    if (candidate === word) continue;
    const distance = editDistance(word, candidate);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}
