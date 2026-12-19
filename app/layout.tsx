import type { Metadata, Viewport } from 'next';
import { Noto_Sans, Noto_Sans_Devanagari } from 'next/font/google';
import './globals.css';

const noto = Noto_Sans({ subsets: ['latin'], variable: '--font-noto', display: 'swap' });
const notoDeva = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  variable: '--font-noto-deva',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CareerTrial',
  description: 'Try a real day in a job before you choose. You decide.',
  manifest: '/manifest.webmanifest',
};

// Pinch-zoom stays enabled: no maximum-scale / user-scalable=no.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f6f5f1',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${noto.variable} ${notoDeva.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
