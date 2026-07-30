import { admin } from '@/lib/supabase';
import { libelleGeneration } from '@/lib/lineage';

export type Fiche = {
  id: string;
  nom: string;
  prenoms: string | null;
  photo_url: string | null;
  branch_id: string | null;
  generation: number | null;
  par_alliance: boolean;
  sexe: 'M' | 'F' | null;
  statut: string;
};

export type StatistiquesFamille = {
  totalMembres: number;
  totalPhotos: number;
  branches: { id: string; label: string; nombre: number }[];
  generations: {
    /** Regroupées par libellé de descendance (Fils/Fille, Petit-fils, Arrière-petit-fils…) */
    label: string;
    nombre: number;
  }[];
  parAlliance: number;
  membres: Fiche[];
};

/**
 * Statistiques de la famille pour les exports (PDF/Excel/Word/JSON).
 * Réutilisable par les quatre formats : ils appellent cette fonction une
 * seule fois et se contentent de mettre les mêmes chiffres en forme.
 *
 * N'exclut que les fiches rejetées (statut = 'rejete'), comme /api/people.
 * Ne filtre PAS par admin — c'est aux routes appelantes de vérifier la
 * session avant d'appeler cette fonction, pas à elle de le faire.
 */
export async function getFamilyStatistics(): Promise<StatistiquesFamille | null> {
  const { data, error } = await admin
    .from('people')
    .select('id, nom, prenoms, photo_url, branch_id, generation, par_alliance, sexe, statut')
    .neq('statut', 'rejete');

  if (error || !data) return null;

  const { data: branchesData } = await admin.from('branches').select('id, label').order('ordre');
  const nomBranche = new Map((branchesData ?? []).map((b) => [b.id, b.label]));

  const branchesComptees = new Map<string, number>();
  for (const p of data) {
    if (!p.branch_id) continue;
    branchesComptees.set(p.branch_id, (branchesComptees.get(p.branch_id) ?? 0) + 1);
  }

  const generationsComptees = new Map<string, number>();
  for (const p of data) {
    const label = libelleGeneration(p.generation, p.sexe);
    generationsComptees.set(label, (generationsComptees.get(label) ?? 0) + 1);
  }

  return {
    totalMembres: data.length,
    totalPhotos: data.filter((p) => !!p.photo_url).length,
    branches: [...branchesComptees.entries()].map(([id, nombre]) => ({
      id,
      label: nomBranche.get(id) ?? 'Lignée inconnue',
      nombre,
    })),
    generations: [...generationsComptees.entries()].map(([label, nombre]) => ({ label, nombre })),
    parAlliance: data.filter((p) => p.par_alliance).length,
    membres: data,
  };
}
