import Link from 'next/link';
import Logo from './Logo';

const LINKS = [
  { href: '/#accueil', label: 'Accueil' },
  { href: '/histoire', label: 'Notre Histoire' },
  { href: '/succession', label: 'Succession' },
  { href: '/actualites', label: 'Actualités' },
  { href: '/#apropos', label: 'À Propos' },
  { href: '/register', label: "Rejoindre l'Arbre Familial" },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-indigo-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <p className="font-display text-xl font-bold">Famille Tamendjong</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            Préserver aujourd&apos;hui l&apos;histoire qui inspirera les générations de demain.
          </p>
          <p className="mt-4 text-sm text-gold-soft">📍 Bamena, Cameroun</p>
          <p className="mt-1 text-sm text-white/70">
            🇨🇲 Réunion Générale de la Famille Tamendjong
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">Liens rapides</p>
          <ul className="mt-4 space-y-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-white/80 hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-6 text-center text-xs text-white/50 sm:px-6">
        <p>© 2026 Famille Tamendjong — Tous droits réservés.</p>
        <p className="mt-2 text-white/60">
          Notre histoire est notre héritage. Ensemble, préservons-la pour les générations futures.
        </p>
      </div>
    </footer>
  );
}
