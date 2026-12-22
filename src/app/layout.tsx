import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { DemoControlBar } from '@/components/DemoControlBar';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Maa Sharada Medical Store • QR Express Pickup (Flat 15% OFF)',
  description:
    'Kanpur’s trusted medical store — Skip the evening queue with QR Express Pickup, Flat 15% OFF on all medicines, live token tracking, and auto-generated bills.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#047857',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
        {children}
        <Suspense fallback={null}>
          <DemoControlBar />
        </Suspense>
      </body>
    </html>
  );
}
