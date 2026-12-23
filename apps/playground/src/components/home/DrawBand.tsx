import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HighlightedCode } from '@/components/HighlightedCode';

const COLOURS = ['#cf2620', '#f08a24', '#f5b800', '#2e8b57', '#1f6fa8', '#7a4bb5'];
const CODE = `എതിരായ (n = 0; n < 18; n++) {
  നിറം(നിറങ്ങൾ[n % 6])
  ചതുരം(110)
  വലത്തോട്ട്(20)
}`;

/** The drawing paper, shown with the kolam that its example program draws. */
export function DrawBand() {
  return (
    <section aria-labelledby="draw-title" className="bg-paper-pink text-paint">
      <div className="page grid items-center gap-x-14 gap-y-8 py-[72px] lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <h2 id="draw-title" className="heading">Draw with code</h2>
          <p className="mt-3 max-w-[46ch] text-xl leading-relaxed">
            Tell the pen to go forward and turn. Put it in a loop and a square becomes a kolam.
          </p>
          <pre lang="ml" className="board mt-6 w-fit max-w-full overflow-x-auto bg-board px-5 py-4 font-mono text-lg leading-[1.8] text-[#eaf3ee]">
            <HighlightedCode code={CODE} />
          </pre>
          <Link href="/draw" className="button button-ink mt-6 h-[54px] px-6">
            Open the drawing paper <ArrowRight className="h-[18px] w-[18px]" />
          </Link>
        </div>
        <svg viewBox="-200 -200 400 400" aria-hidden="true" className="mx-auto w-full max-w-[380px] bg-white">
          {Array.from({ length: 18 }, (_, n) => (
            <rect key={n} width="110" height="110" y="-110" fill="none" stroke={COLOURS[n % 6]} strokeWidth="4" strokeLinejoin="round" transform={`rotate(${n * 20})`} />
          ))}
        </svg>
      </div>
    </section>
  );
}
