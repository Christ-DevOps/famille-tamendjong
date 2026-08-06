/** Nom affiché de l'ancêtre fondateur. Doit correspondre à seed.sql. */
export const ANCETRE = 'GrandPere Tamendjong';

export type Personne = {
  id: string;
  nom: string;
  prenoms?: string | null;
  surnom?: string | null;
  sexe?: 'M' | 'F' | null;
  generation?: number | null;
  annee_naissance?: number | null;
};

export const nomComplet = (p: Personne) =>
  [p.nom, p.prenoms].filter(Boolean).join(' ') + (p.surnom ? ` « ${p.surnom} »` : '');

/**
 * Libellé de descendance. C'est une valeur CALCULÉE : on ne la demande
 * jamais dans le formulaire, on la déduit du lien vers le parent.
 * 0 = l'ancêtre, 1 = fils/fille, 2 = petit-fils, 3 = arrière-petit-fils…
 */
export function libelleGeneration(gen: number | null | undefined, sexe?: 'M' | 'F' | null): string {
  if (gen === null || gen === undefined) return 'Entré(e) dans la famille par alliance';
  if (gen === 0) return 'Ancêtre fondateur';
  const f = sexe === 'F';
  if (gen === 1) return f ? 'Fille' : 'Fils';
  const base = f ? 'petite-fille' : 'petit-fils';
  const mot = 'arrière-'.repeat(gen - 2) + base;
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}
