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
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-indigo-deep/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="merci-titre"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center shadow-xl sm:h-auto sm:rounded-3xl sm:p-8"
      >
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-12 w-12" strokeWidth={1.5} />
        </div>
        <h2 id="merci-titre" className="text-2xl font-bold text-indigo sm:text-3xl">
          Merci {prenom?.trim()} {nom?.trim()}
        </h2>
        <p className="mt-2 inline-block rounded-full bg-indigo-soft px-4 py-1.5 text-sm font-semibold text-indigo">
          {libelle} de {ANCETRE}
        </p>
        <p className="mt-4 text-base text-ink/80">
          Votre participation contribue à préserver l&apos;histoire de la famille Tamendjong.
        </p>
        <p className="mt-3 text-sm font-medium text-muted">
          Fiers de nos racines Bamena.
          <br />
          Bonne réunion familiale.
        </p>
        <div className="mt-auto flex flex-col gap-3 pt-8">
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
