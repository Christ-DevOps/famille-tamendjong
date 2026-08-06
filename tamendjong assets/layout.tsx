import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque } from 'next/font/google';
import './globals.css';

// Une seule police web, poids limités, sous-ensemble latin.
// Tout le corps de texte utilise les polices système : zéro octet à charger.
const titre = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['700'],
  display: 'swap',
  variable: '--police-titre',
});

export const metadata: Metadata = {
  title: 'Famille Tamendjong — Recensement',
  description:
    "Enregistrez-vous pour reconstituer l'arbre généalogique de la famille depuis Papa Tamendjong.",
  openGraph: {
    title: 'Famille Tamendjong — Recensement',
    description: 'Quelques minutes pour inscrire votre nom dans l’arbre de la famille.',
    locale: 'fr_CM',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#16224F',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={titre.variable}>{children}</body>
    </html>
  );
}
