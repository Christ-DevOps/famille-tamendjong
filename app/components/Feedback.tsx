'use client';

import { motion } from 'framer-motion';
import { MessageSquareHeart } from 'lucide-react';

const SUGGESTIONS = [
  'L’amélioration de l’arbre généalogique.',
  'Les archives photographiques.',
  'Les histoires racontées par nos anciens.',
  'Les événements familiaux.',
  'Les fonctionnalités futures.',
  'La préservation de notre patrimoine culturel.',
];

export default function Feedback() {
  const mail =
    'mailto:?subject=' +
    encodeURIComponent('Suggestion — Plateforme Famille Tamendjong') +
    '&body=' +
    encodeURIComponent('Bonjour,\n\nVoici ma suggestion :\n\n');

  return (
    <section id="feedback" className="bg-cotton py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-border bg-white p-8 shadow-sm sm:p-10"
        >
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-soft text-indigo">
            <MessageSquareHeart className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-bold text-indigo sm:text-4xl">
            Construisons Ensemble Cette Mémoire Familiale
          </h2>
          <div className="mt-5 space-y-4 text-muted leading-relaxed">
            <p>
              Cette plateforme constitue la première version d&apos;un projet beaucoup plus ambitieux.
              Votre avis est essentiel pour l&apos;améliorer.
            </p>
            <p>
              Si vous constatez une erreur, souhaitez proposer une nouvelle fonctionnalité ou
              simplement partager votre avis, nous serons heureux de vous lire.
            </p>
          </div>

          <p className="mt-8 text-sm font-bold uppercase tracking-wider text-indigo">
            Nous serions particulièrement intéressés par
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {SUGGESTIONS.map((s) => (
              <li key={s} className="rounded-xl bg-cotton px-4 py-3 text-sm text-ink">
                {s}
              </li>
            ))}
          </ul>

          <a
            href={mail}
            className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-gold px-6 text-base font-bold text-indigo-deep transition-colors hover:bg-gold-hover sm:w-auto"
          >
            Partager une suggestion
          </a>
        </motion.div>
      </div>
    </section>
  );
}
