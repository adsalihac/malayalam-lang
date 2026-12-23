'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { RouteStrip } from '@/components/games/RouteStrip';
import { RoundTabs } from '@/components/games/RoundTabs';
import { Ticket } from '@/components/games/Ticket';
import { GameTop } from '@/components/games/GameTop';
import { HighlightedCode } from '@/components/HighlightedCode';
import { useProgress } from '@/hooks/useProgress';
import { GUESS_ROUNDS, type GuessQuestion, type GuessRound } from '@/lib/games/guess';
import { shuffle } from '@/lib/games/shuffle';

type Shuffled = (GuessQuestion & { options: string[] })[];

const mix = (questions: GuessQuestion[]): Shuffled =>
  shuffle(questions).map((q) => ({ ...q, options: shuffle([q.answer, ...q.wrong]) }));

export default function GuessPage() {
  const [done, complete] = useProgress('guess');
  const [currentId, setCurrentId] = useState(GUESS_ROUNDS[0].id);
  const index = GUESS_ROUNDS.findIndex((r) => r.id === currentId);

  return (
    <>
      <GameTop title="What will it show?">
        <RoundTabs rounds={GUESS_ROUNDS} current={currentId} done={done} onPick={setCurrentId} />
      </GameTop>
      <Questions
        key={currentId}
        id={currentId}
        questions={GUESS_ROUNDS[index].questions}
        next={GUESS_ROUNDS[index + 1]}
        onComplete={complete}
        onNext={setCurrentId}
      />
    </>
  );
}

function Questions({
  id,
  questions,
  next,
  onComplete,
  onNext,
}: Readonly<{
  id: string;
  questions: GuessQuestion[];
  next?: GuessRound;
  onComplete: (id: string) => void;
  onNext: (id: string) => void;
}>) {
  const [round, setRound] = useState<Shuffled>();
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  // Shuffled in the browser only, so the page and the server agree at first.
  useEffect(() => setRound(mix(questions)), [questions]);

  const score = round ? answers.filter((a, i) => a === round[i].answer).length : 0;
  const finished = round !== undefined && index === round.length;

  useEffect(() => {
    if (finished) onComplete(id);
  }, [finished, id, onComplete]);

  const again = () => {
    setRound(mix(questions));
    setAnswers([]);
    setIndex(0);
  };

  const question = round?.[index];
  const picked = answers[index];

  return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        {round && (
          <RouteStrip
            total={round.length}
            at={answers.length}
            missed={answers.map((a, i) => (a === round[i].answer ? -1 : i))}
            celebrate={finished && score * 2 >= round.length}
            label={`${answers.length} of ${round.length} answered, ${score} right`}
          />
        )}
        {question && (
          <>
            {/* Always lit like a destination board, whatever the theme */}
            <div className="dark mt-5 rounded-lg bg-[#12302a] p-1.5">
              <pre className="overflow-x-auto rounded border-2 border-[#ffc629] p-5 font-mono text-lg leading-9 text-white sm:p-6">
                <HighlightedCode code={question.code} />
              </pre>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {question.options.map((option, i) => {
                const isAnswer = option === question.answer;
                const answered = picked !== undefined;
                return (
                  <Ticket
                    key={option}
                    n={i}
                    stub={'ABCD'.charAt(i)}
                    disabled={answered}
                    onClick={() => setAnswers(answers.concat(option))}
                    state={!answered ? 'plain' : isAnswer ? 'right' : picked === option ? 'wrong' : 'faded'}
                    className="min-h-[60px] font-mono text-lg font-semibold"
                  >
                    {option}
                    {answered && isAnswer && <Check className="ml-auto h-6 w-6 text-leaf" strokeWidth={3} aria-label="Right answer" />}
                    {picked === option && !isAnswer && <X className="ml-auto h-6 w-6 text-bus-text" strokeWidth={3} aria-label="Your answer" />}
                  </Ticket>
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
                : 'Play it again and the questions come in a different order.'}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {next ? (
                <button type="button" className="button button-bus h-12 px-6 text-lg" onClick={() => onNext(next.id)}>
                  Next round: {next.en}
                </button>
              ) : (
                <Link href="/games" className="button button-bus h-12 px-6 text-lg">More games</Link>
              )}
              <button type="button" className="button button-plain h-12 px-6 text-lg" onClick={again}>Play again</button>
            </div>
          </div>
        )}
      </main>
  );
}
