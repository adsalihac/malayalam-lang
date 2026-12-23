'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { GameTop } from '@/components/games/GameTop';
import { HighlightedCode } from '@/components/HighlightedCode';
import { GUESS_QUESTIONS, type GuessQuestion } from '@/lib/games/guess';
import { shuffle } from '@/lib/games/shuffle';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/utils';

type Round = (GuessQuestion & { options: string[] })[];

const newRound = (): Round =>
  shuffle(GUESS_QUESTIONS).map((q) => ({ ...q, options: shuffle([q.answer, ...q.wrong]) }));

export default function GuessPage() {
  const [round, setRound] = useState<Round>();
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  // Shuffled in the browser only, so the page and the server agree at first.
  useEffect(() => setRound(newRound()), []);

  const score = round ? answers.filter((a, i) => a === round[i].answer).length : 0;
  const finished = round !== undefined && index === round.length;

  useEffect(() => {
    if (finished && score > Number(storage.get('guess-best') ?? 0)) storage.set('guess-best', String(score));
  }, [finished, score]);

  const again = () => {
    setRound(newRound());
    setAnswers([]);
    setIndex(0);
  };

  const question = round?.[index];
  const picked = answers[index];

  return (
    <>
      <GameTop title="What will it show?">
        {round && (
          <div className="flex items-center gap-1.5" role="img" aria-label={`${score} right out of ${answers.length} answered`}>
            {round.map((q, i) => (
              <span
                key={q.code}
                className={cn(
                  'h-3.5 w-3.5 rounded-full border-2',
                  i === index && 'border-ink',
                  answers[i] !== undefined && (answers[i] === q.answer ? 'border-leaf bg-leaf' : 'border-bus bg-bus')
                )}
              />
            ))}
          </div>
        )}
      </GameTop>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {question && (
          <>
            <pre className="overflow-x-auto rounded-lg border bg-surface p-5 font-mono text-lg leading-9 sm:p-7">
              <HighlightedCode code={question.code} />
            </pre>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {question.options.map((option) => {
                const isAnswer = option === question.answer;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={picked !== undefined}
                    onClick={() => setAnswers(answers.concat(option))}
                    className={cn(
                      'flex min-h-[56px] items-center gap-3 rounded border-2 bg-surface px-5 py-2.5 text-left font-mono text-lg font-semibold enabled:hover:border-ink',
                      picked !== undefined && isAnswer && 'border-leaf text-leaf',
                      picked === option && !isAnswer && 'border-bus text-bus-text',
                      picked !== undefined && !isAnswer && picked !== option && 'opacity-50'
                    )}
                  >
                    {option}
                    {picked !== undefined && isAnswer && <Check className="ml-auto h-5 w-5" strokeWidth={3} aria-label="Right answer" />}
                    {picked === option && !isAnswer && <X className="ml-auto h-5 w-5" strokeWidth={3} aria-label="Your answer" />}
                  </button>
                );
              })}
            </div>
            <div role="status" className="mt-6 min-h-[96px]">
              {picked !== undefined && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                  <p className="min-w-[24ch] flex-1 text-lg leading-relaxed">
                    <strong>{picked === question.answer ? 'Right. ' : `It shows ${question.answer}. `}</strong>
                    {question.why}
                  </p>
                  <button type="button" autoFocus className="button button-bus h-12 px-6 text-lg" onClick={() => setIndex(index + 1)}>
                    {index + 1 === round.length ? 'See your score' : 'Next question'}
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {finished && (
          <div className="py-10 text-center">
            <p className="painted text-7xl">{score} / {round.length}</p>
            <p className="mt-4 text-xl text-soft">
              {score === round.length
                ? 'Every one right. You read code like a timetable.'
                : 'Another round comes in a different order. The lessons cover every idea here.'}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" className="button button-bus h-12 px-6 text-lg" onClick={again}>Play again</button>
              <Link href={score === round.length ? '/games' : '/learn'} className="button button-plain h-12 px-6 text-lg">
                {score === round.length ? 'More games' : 'Go to the lessons'}
              </Link>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
