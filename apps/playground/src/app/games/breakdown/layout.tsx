import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Breakdown',
  description: 'The bus has broken down because one line of its program is wrong. Find the line and pick the repair.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
