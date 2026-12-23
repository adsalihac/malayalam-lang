import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Match the words',
  description: 'Pair Malayalam keywords with what they do, against the clock.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
