'use client';

import { motion } from 'framer-motion';
import { HeartHandshake, Lightbulb, Shield, Users } from 'lucide-react';

const AMBITIONS = [
  'Reconstituer un arbre généalogique interactif.',
  'Préserver les photographies des différentes générations.',
  'Conserver les récits familiaux racontés par nos aînés.',
  'Archiver les événements importants de la famille.',
  'Faciliter l’identification des liens de parenté.',
  'Transmettre notre histoire aux générations futures.',
  'Développer un assistant intelligent capable de raconter automatiquement l’histoire de notre famille.',
];

const VALEURS = [
  { title: 'Préserver', text: 'Notre histoire mérite d’être conservée.', icon: Shield },
  { title: 'Transmettre', text: 'Nos enfants doivent connaître leurs origines.', icon: Lightbulb },
  { title: 'Rassembler', text: 'Même éloignés, nous restons une seule famille.', icon: Users },
  { title: 'Innover', text: 'Mettre la technologie au service de notre patrimoine.', icon: HeartHandshake },
];

export default function Apropos() {
  return (
    <section id="apropos" className="bg-indigo py-20 text-white sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">À propos</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Pourquoi cette plateforme ?</h2>
          <div className="mt-6 space-y-4 text-white/80 leading-relaxed">
            <p>Cette plateforme est née d&apos;un constat simple.</p>
            <p>
              Lors des réunions familiales, nous retrouvons souvent des cousins, cousines, oncles,
              tantes et grands-parents que nous n&apos;avions pas vus depuis plusieurs années.
              Beaucoup de jeunes ignorent aujourd&apos;hui leurs liens exacts avec certains membres
              de la famille.
            </p>
            <p>
              Grâce aux technologies numériques, il est désormais possible de préserver cette mémoire
              familiale de manière durable. En quelques minutes, chaque membre peut enregistrer ses
              informations afin de contribuer à un projet qui profitera à toute la famille.
            </p>
            <p className="font-semibold text-gold-soft">
              Notre ambition dépasse largement cette réunion familiale. Nous souhaitons construire
              une véritable mémoire numérique de la famille Tamendjong.
            </p>
          </div>

          <ul className="mt-8 space-y-3">
            {AMBITIONS.map((item) => (
              <li key={item} className="flex gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-white/90">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="mt-16">
          <h3 className="text-center text-xl font-bold text-gold">Nos valeurs</h3>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {VALEURS.map((v, i) => (
              <motion.article
                key={v.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <v.icon className="mb-3 h-6 w-6 text-gold" strokeWidth={1.6} />
                <h4 className="text-lg font-bold">{v.title}</h4>
                <p className="mt-2 text-sm text-white/75">{v.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
