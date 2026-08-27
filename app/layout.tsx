import type { Metadata, Viewport } from 'next';
import { Geist_Mono } from 'next/font/google';
import './globals.css';

const mono = Geist_Mono({ variable: '--font-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://the-lost-404.ekinovandri46.chatgpt.site'),
  title: {
    default: '404 — The Lost Collection',
    template: '%s — 404',
  },
  description: 'Join the waitlist for 404, a collection of 2,222 corrupted digital artifacts.',
  applicationName: '404',
  openGraph: {
    type: 'website',
    siteName: '404 — The Lost Collection',
    title: '404 — The Lost Collection',
    description: 'Join the waitlist for 2,222 corrupted digital artifacts on Robinhood Chain.',
    images: [{
      url: '/og.png',
      width: 1731,
      height: 909,
      alt: '404 — The Lost Collection',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '404 — The Lost Collection',
    description: 'Join the waitlist for 2,222 corrupted digital artifacts on Robinhood Chain.',
    images: ['/og.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#050606',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={mono.variable}>{children}</body>
    </html>
  );
}
