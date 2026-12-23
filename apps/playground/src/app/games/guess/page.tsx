'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, X } from 'lucide-react';
import { GameBar, RoundTabs } from '@/components/games/GameBar';
import { HighlightedCode } from '@/components/HighlightedCode';
import { KiliPicture } from '@/components/art/Crew';
import { RouteStrip } from '@/components/RouteStrip';
import { Verdict } from '@/components/Verdict';
import { useProgress } from '@/hooks/useProgress';
import { GUESS_ROUNDS, type GuessQuestion, type GuessRound } from '@/lib/games/guess';
import { shuffle } from '@/lib/games/shuffle';
import { cn } from '@/lib/utils';

type Shuffled = (GuessQuestion & { options: string[] })[];

const mix = (questions: GuessQuestion[]): Shuffled =>
  shuffle(questions).map((q) => ({ ...q, options: shuffle([q.answer, ...q.wrong]) }));

export default function GuessPage() {
  const [done, complete] = useProgress('guess');
  const [currentId, setCurrentId] = useState(GUESS_ROUNDS[0].id);
  const index = GUESS_ROUNDS.findIndex((r) => r.id === currentId);

  return (
    <>
      <GameBar title="What will it show?">
        <RoundTabs rounds={GUESS_ROUNDS} current={currentId} done={done} onPick={setCurrentId} />
      </GameBar>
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

  const right = picked === question?.answer;

  return (
    <main className="board flex flex-1 flex-col bg-board text-[#eaf3ee]">
      {round && (
        <RouteStrip
          stops={round.map((q, i) => ({
            label: `Question ${i + 1}`,
            state: answers[i] === undefined ? undefined : answers[i] === q.answer ? 'done' : 'missed',
          }))}
          at={index}
          label={`${answers.length} of ${round.length} answered, ${score} right`}
        />
      )}
      {question && (
        <>
          <div className="mx-auto w-full max-w-4xl flex-1 px-5 py-9 sm:px-8 sm:py-12">
            <div className="flex items-start justify-between gap-6">
              <pre className="min-h-[130px] min-w-0 overflow-x-auto font-mono text-xl leading-[1.9] sm:text-2xl sm:leading-[1.9]">
                <HighlightedCode code={question.code} />
              </pre>
              <KiliPicture className="hidden w-[110px] shrink-0 sm:block" />
            </div>
            <div className="mt-8 grid gap-0.5 sm:grid-cols-2">
              {question.options.map((option) => {
                const isAnswer = option === question.answer;
                const answered = picked !== undefined;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    onClick={() => setAnswers(answers.concat(option))}
                    className={cn(
                      'flex min-h-[72px] items-center justify-center gap-3 bg-white/15 px-5 py-3 font-mono text-xl font-semibold enabled:hover:bg-sun enabled:hover:text-paint',
                      answered && (isAnswer ? 'bg-[#8fdfae] text-paint' : picked === option ? 'bg-[#f29b90] text-paint' : 'text-white/60')
                    )}
                  >
                    {option}
                    {answered && isAnswer && <Check className="h-6 w-6 shrink-0" strokeWidth={3} aria-label="Right answer" />}
                    {picked === option && !isAnswer && <X className="h-6 w-6 shrink-0" strokeWidth={3} aria-label="Your answer" />}
                  </button>
                );
              })}
            </div>
          </div>
          {picked !== undefined && (
            <Verdict
              kind={right ? 'good' : 'hint'}
              title={right ? <span lang="ml">ശരിയാണ്!</span> : `It shows ${question.answer}`}
              action={
                <button type="button" autoFocus className="button button-bus h-14 px-6 text-[19px] !outline-current" onClick={() => setIndex(index + 1)}>
                  {index + 1 === round.length ? 'See your score' : 'Next question'} <ArrowRight className="h-[18px] w-[18px]" />
                </button>
              }
            >
              {question.why}
            </Verdict>
          )}
        </>
      )}

      {finished && (
        <div className="my-auto px-5 py-14 text-center">
          <p className="painted text-8xl">{score} / {round.length}</p>
          <p className="mt-4 text-xl text-white/85">
            {score === round.length
              ? 'Every one right. You read code like a timetable.'
              : 'Play it again and the questions come in a different order.'}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {next ? (
              <button type="button" className="button button-bus h-14 px-6 text-[19px]" onClick={() => onNext(next.id)}>
                Next round: {next.en}
              </button>
            ) : (
              <Link href="/games" className="button button-bus h-14 px-6 text-[19px]">More games</Link>
            )}
            <button type="button" className="button button-white h-14 px-6 text-[19px]" onClick={again}>Play again</button>
          </div>
        </div>
      )}
    </main>
  );
}
