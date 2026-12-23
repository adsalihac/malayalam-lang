import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Put the lines in order',
  description: 'Rebuild a shuffled Malayalam program so it runs.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
