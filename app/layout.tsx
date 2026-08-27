import type { Metadata, Viewport } from 'next';
import { Geist_Mono } from 'next/font/google';
import { SignalCursor } from './signal-cursor';
import './globals.css';

const mono = Geist_Mono({ variable: '--font-mono', subsets: ['latin'] });

function parseSiteUrl(value: string | undefined) {
  const candidate = value?.trim();
  if (!candidate) return null;

  try {
    return new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
  } catch {
    return null;
  }
}

const metadataBase = parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
  ?? parseSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  ?? parseSiteUrl(process.env.VERCEL_URL)
  ?? new URL('http://localhost:3000');

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: '404 | Not Found Token',
    template: '%s | 404',
  },
  description: 'Join the waitlist for 404, a collection of 2,222 corrupted digital artifacts.',
  applicationName: '404',
  openGraph: {
    type: 'website',
    siteName: '404 | Not Found Token',
    title: '404 | Not Found Token',
    description: 'Join the waitlist for 2,222 corrupted digital artifacts on Robinhood.',
    images: [{
      url: '/og.png',
      width: 1734,
      height: 907,
      alt: '404 — Not Found Token',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '404 | Not Found Token',
    description: 'Join the waitlist for 2,222 corrupted digital artifacts on Robinhood.',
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
      <body className={mono.variable}>
        {children}
        <SignalCursor />
      </body>
    </html>
  );
}
