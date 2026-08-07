'use client';

import { motion } from 'framer-motion';

const ETAPES = [
  'GrandPere Tamendjong',
  'Les premières générations',
  'Les différentes branches familiales',
  'Nos grands-parents',
  'Nos parents',
  'Notre génération',
  'Les générations futures',
];

export default function Histoire() {
  return (
    <section id="histoire" className="relative bg-cotton py-20 sm:py-28">
      <div className="absolute inset-0 ndop-pattern opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-hover">Notre histoire</p>
          <h2 className="mt-3 text-3xl font-bold text-indigo sm:text-4xl">
            De GrandPere Tamendjong à Nous
          </h2>
          <div className="mt-6 space-y-4 text-muted leading-relaxed">
            <p>L&apos;histoire de la famille Tamendjong est avant tout une histoire de transmission.</p>
            <p>
              Au fil des années, les générations se sont succédé, les enfants sont devenus parents,
              les familles se sont agrandies et les descendants se sont installés dans différentes
              villes du Cameroun ainsi qu&apos;à travers le monde.
            </p>
            <p>
              Malgré cette évolution, une chose demeure inchangée : nous partageons tous les mêmes
              racines. Ces racines remontent à <strong className="text-indigo">GrandPere Tamendjong</strong>,
              notre ancêtre commun.
            </p>
            <p>
              Aujourd&apos;hui, beaucoup d&apos;entre nous connaissent leurs parents et leurs
              grands-parents, mais il devient progressivement plus difficile d&apos;identifier les
              générations précédentes. Les anciens qui détenaient une partie de cette mémoire
              disparaissent peu à peu.
            </p>
            <p>
              Cette plateforme constitue la première étape vers la création d&apos;une archive
              numérique de la famille Tamendjong. Chaque photographie, chaque nom, chaque information
              partagée contribuera à reconstruire progressivement notre arbre généalogique.
            </p>
            <p className="font-semibold text-indigo">
              Notre histoire ne doit pas seulement être racontée. Elle doit être préservée.
            </p>
          </div>
        </motion.div>

        <motion.ol
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-14 flex flex-col items-center"
        >
          {ETAPES.map((label, i) => (
            <li key={label} className="flex w-full flex-col items-center">
              <div className="w-full rounded-2xl border border-border bg-white px-5 py-4 text-center shadow-sm">
                <span className="text-lg font-bold text-indigo sm:text-xl">{label}</span>
              </div>
              {i < ETAPES.length - 1 && (
                <div className="flex h-9 flex-col items-center text-gold" aria-hidden>
                  <span className="h-full w-px bg-gold/50" />
                  <span className="text-sm leading-none">↓</span>
                </div>
              )}
            </li>
          ))}
        </motion.ol>

        <blockquote className="mt-12 border-l-4 border-gold pl-5 text-lg font-medium italic text-indigo">
          « Nous ne sommes pas seulement les héritiers de notre histoire ; nous en sommes également
          les gardiens. »
        </blockquote>

        <div className="mt-10 text-center">
          <a
            href="/histoire"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo px-5 text-sm font-bold text-white hover:bg-navy"
          >
            Explorer l&apos;histoire complète →
          </a>
        </div>
      </div>
    </section>
  );
}
