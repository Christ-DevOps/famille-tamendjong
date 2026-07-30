'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Share2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { ANCETRE } from '@/lib/lineage';

type Props = {
  prenom?: string;
  nom?: string;
  libelle: string;
  onHome: () => void;
  onShare: () => void;
  onContinue?: () => void;
};

export default function SuccessModal({
  prenom,
  nom,
  libelle,
  onHome,
  onShare,
  onContinue,
}: Props) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-deep/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="merci-titre"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl"
      >
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-12 w-12" strokeWidth={1.5} />
        </div>
        <h2 id="merci-titre" className="text-2xl font-bold text-indigo">
          Merci {prenom?.trim()} {nom?.trim()}
        </h2>
        <p className="mt-2 inline-block rounded-full bg-indigo-soft px-4 py-1.5 text-sm font-semibold text-indigo">
          {libelle} de {ANCETRE}
        </p>
        <p className="mt-4 text-ink/80">
          Votre participation contribue à préserver l&apos;histoire de la famille Tamendjong.
        </p>
        <p className="mt-3 text-sm font-medium text-muted">
          Fiers de nos racines Bamena.
          <br />
          Bonne réunion familiale.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          {onContinue && (
            <Button type="button" size="lg" className="w-full" onClick={onContinue}>
              Enregistrer une autre personne
            </Button>
          )}
          <Button type="button" variant="ghost" className="w-full" onClick={onHome}>
            Retour à l&apos;accueil
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={onShare}>
            <Share2 className="h-4 w-4" />
            Partager le lien
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
