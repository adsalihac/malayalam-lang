import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Playground',
  description: 'Write, run and share MalayalamLang programs in the browser.',
};

export default function PlayLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
