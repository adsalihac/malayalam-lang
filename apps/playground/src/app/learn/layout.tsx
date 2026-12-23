import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Learn',
  description: 'Ten short lessons that teach programming with Malayalam keywords.',
};

export default function LearnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
