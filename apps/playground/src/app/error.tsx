'use client';

import Link from 'next/link';
import { KiliPicture } from '@/components/art/Crew';

/** Shown in place of a page that has broken, so nobody is left with a blank screen. */
export default function PageError({ reset }: Readonly<{ error: Error; reset: () => void }>) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-hint px-5 py-12 text-center text-hint-ink">
      <KiliPicture className="w-24" />
      <h1 className="painted text-[2.5rem]">The bus broke down</h1>
      <p className="max-w-[38ch] text-xl leading-relaxed">
        Something went wrong on this page. Your programs are saved in this browser, so nothing is lost.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="button button-bus h-14 px-6 text-[19px]" onClick={reset}>Try again</button>
        <Link href="/" className="button button-white h-14 px-6 text-[19px]">Go home</Link>
      </div>
    </main>
  );
}
