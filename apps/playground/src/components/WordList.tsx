import { KEYWORDS } from '@malayalamlang/core';
import { MEANINGS } from '@/lib/meanings';

/** Every keyword; choosing one types it into the editor. */
export function WordList({ onPick }: Readonly<{ onPick: (word: string) => void }>) {
  return (
    <div className="p-4 sm:p-5">
      <p className="mb-3 text-soft">Choose a word to type it into your program.</p>
      <ul className="divide-y">
        {KEYWORDS.map((k) => (
          <li key={k.js} className="grid grid-cols-[1fr_1fr] items-center gap-x-2 py-1.5 sm:grid-cols-[1.2fr_1fr_1.2fr]">
            {[k.ml, k.manglish].map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => onPick(word)}
                className="tok-keyword -ml-2 rounded px-2 py-1.5 text-left font-mono hover:bg-sunken"
              >
                {word}
              </button>
            ))}
            <span className="col-span-2 text-sm text-soft sm:col-span-1">{MEANINGS[k.js]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
