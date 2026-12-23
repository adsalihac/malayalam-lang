import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'Daily trip',
  description: 'One small program to write each day. Keep it up for a week to earn a sticker.',
};

export default function TripLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--tabs))] flex-col lg:h-dvh">
      <SiteHeader />
      {children}
    </div>
  );
}
