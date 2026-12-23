import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Drive the bus',
  description: 'Steer a bus to the last stop by writing a program in Malayalam.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
