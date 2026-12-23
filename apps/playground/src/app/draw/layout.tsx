import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Draw with code',
  description: 'Write a program in Malayalam that draws: lines, turns, colours, loops and patterns.',
};

export default function DrawLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--tabs))] flex-col lg:h-dvh">
      <SiteHeader />
      {children}
    </div>
  );
}
