import { ANCETRE, libelleGeneration } from '@/lib/lineage';

type Props = {
  generation: number | null;
  prenom?: string;
  nom?: string;
  sexe?: string | null;
};

export default function GenerationRibbon({ generation, prenom, nom, sexe }: Props) {
  return (
    <div className="mb-5 rounded-2xl border border-indigo-soft bg-indigo-soft/40 px-4 py-3">
      {generation !== null ? (
        <>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-full bg-white px-2.5 py-1 font-medium">{ANCETRE}</span>
            <span>→</span>
            {generation > 2 && (
              <>
                <span className="rounded-full bg-white px-2.5 py-1">
                  {generation - 1} génération{generation - 1 > 1 ? 's' : ''}
                </span>
                <span>→</span>
              </>
            )}
            <span className="rounded-full bg-indigo px-2.5 py-1 font-semibold text-white">
              {prenom || nom || 'vous'}
            </span>
          </div>
          <p className="mt-2 text-base font-bold text-indigo">
            {libelleGeneration(generation, sexe || null)}
          </p>
        </>
      ) : (
        <p className="text-sm text-muted">
          Choisissez votre père ou votre mère à l&apos;étape 2 : votre place dans l&apos;arbre
          s&apos;affichera ici.
        </p>
      )}
    </div>
  );
}
