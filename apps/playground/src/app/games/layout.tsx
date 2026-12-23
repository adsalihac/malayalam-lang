import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: { default: 'Games', template: '%s · MalayalamLang' },
  description: 'Four small games that teach programming in Malayalam: drive a bus, order the lines, guess the output and match the words.',
};

export default function GamesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--tabs))] flex-col">
      <SiteHeader />
      {children}
    </div>
  );
}
