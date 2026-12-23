import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Learn',
  description: 'Fourteen short stops, one for each district of Kerala, that teach programming with Malayalam keywords.',
};

export default function LearnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
