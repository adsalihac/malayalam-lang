'use client';

import { ThemeProvider } from 'next-themes';
import { PassNews } from './PassNews';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      themes={['light', 'dark', 'amoled']}
    >
      {children}
      <PassNews />
    </ThemeProvider>
  );
}
