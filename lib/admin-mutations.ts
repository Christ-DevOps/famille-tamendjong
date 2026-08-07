import { admin } from '@/lib/supabase';

/**
 * Après toute écriture qui touche pere_id, mere_id ou une union : la
 * génération se recalcule depuis la racine (people_tree), puis les fiches
 * dont les deux parents sont connus sont rattachées à leur union. Changer un
 * parent modifie la génération de toute la descendance — ce n'est jamais
 * une mise à jour d'une seule ligne, toujours cette paire d'appels.
 */
export async function recalculerArbre(): Promise<string | null> {
  const r1 = await admin.rpc('recalculer_generations');
  if (r1.error) return r1.error.message;
  const r2 = await admin.rpc('rattacher_unions');
  if (r2.error) return r2.error.message;
  return null;
}

export const texte = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return s === '' ? null : s.slice(0, 4000);
};

export const entier = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : parseInt(String(v), 10);
  return Number.isFinite(n) ? n : null;
};

export const booleen = (v: unknown, def: boolean): boolean =>
  typeof v === 'boolean' ? v : def;

const SEXES = new Set(['M', 'F']);
export const sexeValide = (v: unknown): 'M' | 'F' | null =>
  typeof v === 'string' && SEXES.has(v) ? (v as 'M' | 'F') : null;

const STATUTS_PERSONNE = new Set(['a_verifier', 'valide', 'doublon', 'rejete']);
const STATUTS_UNION = new Set(['mariee', 'decedee', 'separee', 'veuve']);

const aPropriete = (body: Record<string, unknown>, cle: string) =>
  Object.prototype.hasOwnProperty.call(body, cle);

function siPresent<T>(
  body: Record<string, unknown>,
  cle: string,
  fn: (v: unknown) => T,
  cible: Record<string, unknown>,
) {
  if (aPropriete(body, cle)) cible[cle] = fn(body[cle]);
}

/**
 * Liste blanche des champs `people` qu'un admin peut créer ou modifier.
 * Un champ absent du corps de requête n'est pas touché (mise à jour
 * partielle) ; un champ envoyé sert, même vide (permet d'effacer une valeur).
 *
 * `generation`, `is_root` et `is_seed` n'y figurent jamais : la génération
 * est dérivée par recalculer_generations(), jamais saisie — même par un
 * admin — et les indicateurs de structure ne se modifient pas au fil de
 * l'eau.
 */
/**
 * Remplit pere_nom / mere_nom depuis les fiches liées quand un id est
 * fourni sans nom (ou avec un nom vide). Évite les cases « — » dans l'admin.
 */
export async function denormaliserNomsParents(
  champs: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const ids = [champs.pere_id, champs.mere_id].filter(
    (id): id is string => typeof id === 'string' && id.length > 0,
  );
  if (!ids.length) return champs;

  const { data } = await admin
    .from('people')
    .select('id, nom, prenoms, surnom')
    .in('id', ids);

  const libelle = (p: { prenoms?: string | null; nom?: string | null; surnom?: string | null }) =>
    [p.prenoms, p.nom].filter(Boolean).join(' ') + (p.surnom ? ` « ${p.surnom} »` : '');

  const out = { ...champs };
  if (typeof champs.pere_id === 'string' && champs.pere_id) {
    const pere = (data ?? []).find((x) => x.id === champs.pere_id);
    if (pere && !texte(champs.pere_nom)) out.pere_nom = libelle(pere);
  }
  if (typeof champs.mere_id === 'string' && champs.mere_id) {
    const mere = (data ?? []).find((x) => x.id === champs.mere_id);
    if (mere && !texte(champs.mere_nom)) out.mere_nom = libelle(mere);
  }
  return out;
}

export function champsPersonne(body: Record<string, unknown>): Record<string, unknown> {
  const p: Record<string, unknown> = {};
  siPresent(body, 'nom', texte, p);
  siPresent(body, 'prenoms', texte, p);
  siPresent(body, 'surnom', texte, p);
  siPresent(body, 'sexe', sexeValide, p);
  siPresent(body, 'photo_url', texte, p);
  siPresent(body, 'annee_naissance', entier, p);
  siPresent(body, 'lieu_naissance', texte, p);
  siPresent(body, 'vivant', (v) => booleen(v, true), p);
  siPresent(body, 'annee_deces', entier, p);
  siPresent(body, 'pere_id', texte, p);
  siPresent(body, 'mere_id', texte, p);
  siPresent(body, 'pere_nom', texte, p);
  siPresent(body, 'mere_nom', texte, p);
  siPresent(body, 'branch_id', texte, p);
  siPresent(body, 'union_id', texte, p);
  siPresent(body, 'par_alliance', (v) => booleen(v, false), p);
  siPresent(body, 'rang_fratrie', entier, p);
  siPresent(body, 'conjoints', texte, p);
  siPresent(body, 'enfants', texte, p);
  siPresent(body, 'telephone', texte, p);
  siPresent(body, 'ville', texte, p);
  siPresent(body, 'quartier', texte, p);
  siPresent(body, 'pays', (v) => texte(v) ?? 'Cameroun', p);
  siPresent(body, 'profession', texte, p);
  siPresent(body, 'anecdote', texte, p);
  siPresent(body, 'biographie', texte, p);
  siPresent(body, 'origine_famille', texte, p);
  siPresent(body, 'est_soi_meme', (v) => booleen(v, true), p);
  siPresent(body, 'rempli_par', texte, p);
  siPresent(body, 'rempli_par_tel', texte, p);
  siPresent(body, 'statut', (v) => (typeof v === 'string' && STATUTS_PERSONNE.has(v) ? v : 'a_verifier'), p);
  return p;
}

/** Vrai si le corps désigne la personne `id` comme son propre père ou sa
 *  propre mère — la seule forme de cycle qu'on peut attraper sans parcourir
 *  tout l'arbre. */
export function estSonPropreParent(id: string, champs: Record<string, unknown>): boolean {
  return champs.pere_id === id || champs.mere_id === id;
}

/** Liste blanche des champs `unions`. `epoux_id` n'y figure pas pour la
 *  création (traité explicitement par la route), mais peut être corrigé
 *  ensuite via PATCH. */
export function champsUnion(body: Record<string, unknown>): Record<string, unknown> {
  const p: Record<string, unknown> = {};
  siPresent(body, 'epoux_id', texte, p);
  siPresent(body, 'epouse_id', texte, p);
  siPresent(body, 'epouse_nom', texte, p);
  siPresent(body, 'rang', entier, p);
  siPresent(body, 'annee_mariage', entier, p);
  siPresent(body, 'branch_id', texte, p);
  siPresent(body, 'note', texte, p);
  siPresent(body, 'biographie_epouse', texte, p);
  siPresent(body, 'periode_mariage', texte, p);
  siPresent(body, 'statut', (v) => (typeof v === 'string' && STATUTS_UNION.has(v) ? v : undefined), p);
  if (p.statut === undefined) delete p.statut;
  return p;
}
