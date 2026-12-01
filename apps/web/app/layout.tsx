import { FICTIONAL_PARTNERSHIPS_NOTICE } from '@mobility/shared';
import type { Metadata } from 'next';
import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// Polices de la charte Isthme (licence OFL), servies par Next.js depuis le domaine du site.
const sourceSans = Source_Sans_3({ subsets: ['latin', 'latin-ext'], variable: '--font-source-sans-3' });
const sourceSerif = Source_Serif_4({ subsets: ['latin', 'latin-ext'], variable: '--font-source-serif-4' });

export const metadata: Metadata = {
  title: 'Isthme · Mobilité internationale',
  description: 'Plateforme de mobilité internationale (projet pédagogique : partenariats fictifs)',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={`${sourceSans.variable} ${sourceSerif.variable}`}>
      <body>
        {children}
        <footer className="mx-auto max-w-2xl px-4 py-6">
          <p>{FICTIONAL_PARTNERSHIPS_NOTICE}</p>
        </footer>
      </body>
    </html>
  );
}
