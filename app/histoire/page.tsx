'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';

const TIMELINE = [
  { annee: 'Origines', titre: 'Les racines', texte: 'Le clan Tamendjong s’enracine dans l’histoire des Grassfields du Cameroun, autour de Bamena.' },
  { annee: 'Fondateur', titre: 'Papa Tamendjong', texte: 'L’ancêtre commun dont la mémoire structure encore les lignées, les alliances et la transmission.' },
  { annee: 'Alliances', titre: 'Quatre épouses, quatre branches', texte: 'Chaque mariage ouvre une lignée. Les descendants d’aujourd’hui s’y rattachent par le sang ou par alliance.' },
  { annee: 'Transmission', titre: 'Les premières générations', texte: 'Fils, filles, petits-enfants — la famille s’étend à travers le Cameroun et la diaspora.' },
  { annee: 'Aujourd’hui', titre: 'Une archive vivante', texte: 'Cette plateforme recueille noms, photos, anecdotes et succession pour que rien ne se perde.' },
];

const VALEURS = [
  { titre: 'Respect', texte: 'Honorer les aînés et la mémoire des disparus.' },
  { titre: 'Unité', texte: 'Une seule famille, plusieurs lignées.' },
  { titre: 'Solidarité', texte: 'Se soutenir dans les joies et les épreuves.' },
  { titre: 'Transmission', texte: 'Donner aux enfants les racines qui les portent.' },
  { titre: 'Sagesse', texte: 'Écouter les récits avant de les écrire.' },
  { titre: 'Travail', texte: 'Bâtir ensemble le bien commun familial.' },
];

export default function HistoirePage() {
  return (
    <div className="min-h-dvh bg-cotton">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-indigo-deep text-white">
        <div className="absolute inset-0 ndop-pattern opacity-20" aria-hidden />
        <div className="relative mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-gold"
          >
            Notre Histoire
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-4 max-w-3xl text-4xl font-bold leading-[1.1] sm:text-5xl md:text-6xl"
          >
            Notre histoire traverse les générations.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 max-w-2xl text-base text-white/75 sm:text-lg"
          >
            Pas seulement un récit. Une expérience de mémoire — origines, alliances, valeurs et
            patrimoine de la famille Tamendjong.
          </motion.p>
        </div>
      </section>

      {/* Origins */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-2xl font-bold text-indigo sm:text-3xl">Origines</h2>
        <div className="mt-6 space-y-4 text-muted leading-relaxed">
          <p>
            L’histoire Tamendjong est une histoire de transmission. Au fil des décennies, les
            générations se sont succédé, les familles se sont agrandies, et les descendants se sont
            installés à Bamena, dans d’autres villes du Cameroun, puis à travers le monde.
          </p>
          <p>
            Malgré cette dispersion, une chose demeure : nous partageons les mêmes racines. Ces
            racines remontent à <strong className="text-indigo">Papa Tamendjong</strong>, notre
            ancêtre commun, et aux alliances qui ont ouvert les quatre grandes lignées.
          </p>
          <p className="font-semibold text-indigo">
            Notre histoire ne doit pas seulement être racontée. Elle doit être préservée.
          </p>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-indigo sm:text-3xl">Frise du temps</h2>
          <ol className="mt-10 space-y-0">
            {TIMELINE.map((etape, i) => (
              <li key={etape.titre} className="relative flex gap-4 pb-10 last:pb-0">
                <div className="flex w-10 flex-col items-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo text-xs font-bold text-gold">
                    {i + 1}
                  </span>
                  {i < TIMELINE.length - 1 && (
                    <span className="mt-1 w-px flex-1 bg-gold/40" aria-hidden />
                  )}
                </div>
                <div className="min-w-0 flex-1 rounded-2xl border border-border bg-cotton p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-gold-hover">{etape.annee}</p>
                  <h3 className="mt-1 text-lg font-bold text-indigo">{etape.titre}</h3>
                  <p className="mt-2 text-sm text-muted">{etape.texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-2xl font-bold text-indigo sm:text-3xl">Valeurs familiales</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VALEURS.map((v) => (
            <div key={v.titre} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <h3 className="text-lg font-bold text-indigo">{v.titre}</h3>
              <p className="mt-2 text-sm text-muted">{v.texte}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA heritage */}
      <section className="border-t border-border bg-indigo-deep py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">Continuer la mémoire</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">
            Explorez la succession traditionnelle, les actualités familiales, ou inscrivez votre nom
            dans l’arbre.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link href="/succession" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gold px-5 font-bold text-navy hover:bg-gold-hover">
              Voir la succession
            </Link>
            <Link href="/actualites" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 px-5 font-bold text-white hover:bg-white/10">
              Actualités
            </Link>
            <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 px-5 font-bold text-white hover:bg-white/10">
              Rejoindre l’arbre
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
