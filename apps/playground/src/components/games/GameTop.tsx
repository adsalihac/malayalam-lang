import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/** Way back, name of the game, and whatever tracks progress in it. */
export function GameTop({ title, children }: Readonly<{ title: string; children?: React.ReactNode }>) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b bg-surface px-4 py-3 sm:px-6">
      <div className="mr-auto flex items-center gap-1">
        <Link href="/games" className="button button-quiet -ml-3 w-10 !px-0" aria-label="All games">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="painted text-2xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}
