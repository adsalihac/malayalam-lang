import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Your pass',
  description: 'Your rank, fares, stars and stickers, the daily trip and the paint shop.',
};

export default function PassLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--tabs))] flex-col">
      <SiteHeader />
      {children}
    </div>
  );
}
