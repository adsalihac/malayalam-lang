import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'What will it show?',
  description: 'Read a short Malayalam program and choose its output.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
