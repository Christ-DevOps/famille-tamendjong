import { admin } from '@/lib/supabase';
import { libelleGeneration, libelleParent } from '@/lib/lineage';

export type FicheComplete = {
  id: string;
  created_at: string;
  nom: string;
  prenoms: string | null;
  surnom: string | null;
  sexe: 'M' | 'F' | null;
  photo_url: string | null;
  annee_naissance: number | null;
  lieu_naissance: string | null;
  vivant: boolean;
  annee_deces: number | null;
  pere_id: string | null;
  mere_id: string | null;
  pere_nom: string | null;
  mere_nom: string | null;
  branch_id: string | null;
  union_id: string | null;
  par_alliance: boolean;
  generation: number | null;
  rang_fratrie: number | null;
  conjoints: string | null;
  enfants: string | null;
  telephone: string | null;
  ville: string | null;
  quartier: string | null;
  pays: string | null;
  profession: string | null;
  anecdote: string | null;
  est_soi_meme: boolean;
  rempli_par: string | null;
  rempli_par_tel: string | null;
  statut: string;
};

export type FicheAplati = Record<string, string | number>;

/** Fiches complètes + lignées, pour tous les formats d'export. Exclut
 *  seulement les fiches rejetées, comme /api/people et /api/admin/data. */
export async function getFichesCompletes(): Promise<{
  fiches: FicheComplete[];
  nomBranche: Map<string, string>;
}> {
  const [{ data: fiches }, { data: branches }] = await Promise.all([
    admin.from('people').select('*').neq('statut', 'rejete').order('generation', { ascending: true, nullsFirst: false }).order('nom'),
    admin.from('branches').select('id, label'),
  ]);

  return {
    fiches: (fiches ?? []) as FicheComplete[],
    nomBranche: new Map((branches ?? []).map((b) => [b.id, b.label as string])),
  };
}

/**
 * Une fiche → une ligne de tableau, en-têtes en français. Logique partagée
 * par tous les formats (JSON, Excel, Word, PDF) : un seul endroit à corriger
 * si un champ change.
 */
export function aplatirFiche(
  p: FicheComplete,
  nomBranche: Map<string, string>,
  repertoire: FicheComplete[] = [],
): FicheAplati {
  return {
    Nom: p.nom,
    Prénoms: p.prenoms ?? '',
    Surnom: p.surnom ?? '',
    Sexe: p.sexe === 'M' ? 'Homme' : p.sexe === 'F' ? 'Femme' : '',
    Descendance: libelleGeneration(p.generation, p.sexe),
    Génération: p.generation ?? '',
    Lignée: p.branch_id ? (nomBranche.get(p.branch_id) ?? '') : '',
    Père: libelleParent(p.pere_id, p.pere_nom, repertoire.length ? repertoire : [p]),
    Mère: libelleParent(p.mere_id, p.mere_nom, repertoire.length ? repertoire : [p]),
    'Rang fratrie': p.rang_fratrie ?? '',
    'Année naissance': p.annee_naissance ?? '',
    'Lieu naissance': p.lieu_naissance ?? '',
    Statut: p.vivant ? 'En vie' : 'Décédé(e)',
    'Année décès': p.annee_deces ?? '',
    Conjoints: p.conjoints ?? '',
    Enfants: p.enfants ?? '',
    Téléphone: p.telephone ?? '',
    Ville: p.ville ?? '',
    Quartier: p.quartier ?? '',
    Pays: p.pays ?? '',
    Profession: p.profession ?? '',
    Anecdote: p.anecdote ?? '',
    Photo: p.photo_url ?? '',
    'Saisi par': p.est_soi_meme ? "Lui/elle-même" : (p.rempli_par ?? ''),
    Reçu: new Date(p.created_at).toLocaleString('fr-FR'),
  };
}
