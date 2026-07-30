import type { Metadata, Viewport } from 'next';
import Providers from '@/app/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Famille Tamendjong — Héritage Numérique',
  description:
    'Préserver l’histoire de la famille Tamendjong depuis GrandPere Tamendjong. Réunion générale annuelle • Bamena • Cameroun.',
  icons: {
    icon: '/bamena-goat.png',
    apple: '/bamena-goat.png',
  },
  openGraph: {
    title: 'Famille Tamendjong — Héritage Numérique',
    description: 'Célébrons nos racines. Préservons notre héritage.',
    locale: 'fr_CM',
    images: [{ url: '/bamena-goat.png', alt: 'Famille Tamendjong — Bamena' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#102b50',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
