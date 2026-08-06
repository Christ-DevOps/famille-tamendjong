/** Nom affiché de l'ancêtre fondateur. Doit correspondre à seed.sql (people.is_root = true). */
export const ANCETRE = "GrandPere Tamendjong";

export type Sexe = "Homme" | "Femme";
export type SexeBd = "M" | "F";

export type Personne = {
  id: string;
  nom: string;
  prenoms?: string | null;
  surnom?: string | null;
  sexe?: Sexe | SexeBd | null;
  generation?: number | null;
  annee_naissance?: number | null;
};

export const estFemme = (sexe?: string | null) =>
  sexe === "Femme" || sexe === "F";

export const estHomme = (sexe?: string | null) =>
  sexe === "Homme" || sexe === "M";

export const nomComplet = (p: Personne) =>
  [p.prenoms, p.nom].filter(Boolean).join(" ") +
  (p.surnom ? ` « ${p.surnom} »` : "");

/**
 * Affiche le parent lié par id (cas le plus fréquent après le formulaire
 * public, qui vide pere_nom / mere_nom dès qu'un id est choisi), sinon le
 * nom saisi à la main.
 */
export function libelleParent(
  id: string | null | undefined,
  nomTexte: string | null | undefined,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  repertoire: Array<Record<string, any> | Personne>,
): string {
  if (id) {
    const p = repertoire.find((x) => x?.id === id);
    if (p?.nom) return nomComplet(p as Personne);
  }
  const manuel = (nomTexte ?? "").trim();
  return manuel;
}

/**
 * Libellé de descendance.
 * 0 = l'ancêtre, 1 = fils/fille, 2 = petit-fils, 3 = arrière-petit-fils…
 */
export function libelleGeneration(
  gen: number | null | undefined,
  sexe?: string | null,
): string {
  if (gen === null || gen === undefined)
    return "Entré(e) dans la famille par alliance";
  if (gen === 0) return "Ancêtre fondateur";
  const f = estFemme(sexe);
  if (gen === 1) return f ? "Fille" : "Fils";
  const base = f ? "petite-fille" : "petit-fils";
  const mot = "arrière-".repeat(Math.max(0, gen - 2)) + base;
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}

/** Normalise les valeurs du formulaire vers les codes acceptés par la table Supabase. */
export function normaliserSexe(v: unknown): SexeBd | null {
  if (v === "Homme" || v === "M") return "M";
  if (v === "Femme" || v === "F") return "F";
  return null;
}

/** Insensible aux accents et à la casse : « helene » doit trouver « Hélène ».
 *  Personne ne tape les accents sur un clavier de téléphone. */
export const normaliserTexte = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

/** Cherche un homonyme exact (nom + prénoms) parmi des personnes déjà
 *  connues. Sert d'avertissement doux avant l'envoi, jamais de blocage :
 *  les noms se répètent légitimement dans une grande famille. */
export function trouverHomonyme<T extends Personne>(
  nom: string,
  prenoms: string,
  liste: T[],
): T | null {
  const cible = normaliserTexte(`${nom} ${prenoms}`);
  if (!cible || cible.length < 3) return null;
  return (
    liste.find((p) => normaliserTexte(`${p.nom} ${p.prenoms ?? ""}`) === cible) ??
    null
  );
}
