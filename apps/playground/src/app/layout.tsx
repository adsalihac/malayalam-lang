import type { Metadata } from 'next';
import { Anek_Malayalam, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const anek = Anek_Malayalam({
  subsets: ['latin', 'malayalam'],
  axes: ['wdth'],
  variable: '--font-sans',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '600'],
});

const title = 'MalayalamLang: write code in Malayalam';
const description =
  'A programming language with Malayalam and Manglish keywords. Learn it in 14 short stops across Kerala and run your programs in the browser.';

export const metadata: Metadata = {
  metadataBase: new URL('https://malayalam-lang-playground.vercel.app'),
  title: { default: title, template: '%s · MalayalamLang' },
  description,
  keywords: ['malayalam', 'manglish', 'programming', 'language', 'playground', 'compiler'],
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${anek.variable} ${plexMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
