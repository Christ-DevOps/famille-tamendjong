import { NextResponse } from "next/server";
import { z } from "zod";
import { admin } from "@/lib/supabase";
import { libelleGeneration, normaliserSexe } from "@/lib/lineage";
import { anneeDepuisDate, composerTelephone } from "@/lib/register-options";
import { debitAutorise, ipDepuisRequete } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_BODY_SIZE = 64 * 1024;

const registerPayloadSchema = z.object({
  nom: z.string().trim().min(1).max(200).optional(),
  prenoms: z.string().trim().max(200).optional(),
  surnom: z.string().trim().max(200).optional(),
  sexe: z.enum(["", "Homme", "Femme", "M", "F"]).optional(),
  photo_url: z.string().trim().max(2000).optional().nullable(),
  date_naissance: z.string().trim().max(20).optional(),
  lieu_naissance: z.string().trim().max(200).optional(),
  vivant: z.boolean().optional(),
  date_deces: z.string().trim().max(20).optional(),
  pere_id: z.string().trim().max(100).optional(),
  pere_nom: z.string().trim().max(200).optional(),
  mere_id: z.string().trim().max(100).optional(),
  mere_nom: z.string().trim().max(200).optional(),
  branch_id: z.string().trim().max(100).optional(),
  rang_fratrie: z.union([z.string(), z.number()]).optional(),
  conjoints: z.string().trim().max(200).optional(),
  enfants: z.string().trim().max(200).optional(),
  indicatif: z.string().trim().max(10).optional(),
  telephone: z.string().trim().max(30).optional(),
  ville: z.string().trim().max(200).optional(),
  quartier: z.string().trim().max(200).optional(),
  pays: z.string().trim().max(200).optional(),
  profession: z.string().trim().max(200).optional(),
  anecdote: z.string().trim().max(4000).optional(),
  est_soi_meme: z.boolean().optional(),
  rempli_par: z.string().trim().max(200).optional(),
  rempli_par_indicatif: z.string().trim().max(10).optional(),
  rempli_par_tel: z.string().trim().max(30).optional(),
  consentement: z.boolean().optional(),
  site_web: z.string().trim().max(200).optional(),
});

const texte = (v: unknown) => {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "" ? null : s.slice(0, 2000);
};
const entier = (v: unknown) => {
  const n = parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? n : null;
};

export async function POST(req: Request) {
  const contentLength = req.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_SIZE) {
    return NextResponse.json(
      { error: "Requête trop volumineuse." },
      { status: 413 },
    );
  }

  if (!debitAutorise(ipDepuisRequete(req))) {
    return NextResponse.json(
      { error: "Trop d’envois depuis cette connexion. Réessayez dans quelques minutes." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  const parsed = registerPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  // Piège à robots : ce champ est masqué à tout humain (voir app/register/page.tsx).
  // S'il est rempli, on répond comme si tout allait bien pour ne pas
  // renseigner un script sur la détection, sans jamais écrire en base.
  if (texte(parsed.data.site_web)) {
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.consentement !== true) {
    return NextResponse.json(
      { error: "Le consentement à la collecte des données est requis." },
      { status: 400 },
    );
  }

  if (!texte(parsed.data.nom)) {
    return NextResponse.json(
      { error: "Le nom est obligatoire." },
      { status: 400 },
    );
  }

  const sexeNorm = normaliserSexe(parsed.data.sexe);
  if (!sexeNorm) {
    return NextResponse.json(
      { error: "Le sexe est obligatoire." },
      { status: 400 },
    );
  }

  const pereId = texte(parsed.data.pere_id);
  const mereId = texte(parsed.data.mere_id);

  // La génération se déduit du parent qui en porte une : une épouse entrée
  // par alliance a generation = null, donc un enfant rattaché à elle seule
  // doit hériter de l'autre parent, pas se retrouver sans génération.
  let generation: number | null = null;
  // branch_id se transmet depuis le parent qui en porte déjà un. Au premier
  // niveau (les enfants de Tamendjong), seule l'épouse par alliance a une
  // lignée — le père commun à toutes les branches n'en a aucune. Dans toutes
  // les générations suivantes, c'est l'inverse : c'est le parent de sang qui
  // porte la lignée, l'éventuel conjoint venu de l'extérieur n'en a pas.
  // D'où la règle : prendre le branch_id du parent de sang s'il en a un,
  // sinon celui de l'autre parent.
  let branchIdHerite: string | null = null;
  let unionId: string | null = null;

  // Noms dénormalisés : le formulaire public vide pere_nom / mere_nom dès
  // qu'un id est choisi — sans ça, la console admin n'affiche que « — ».
  let pereNom = texte(parsed.data.pere_nom);
  let mereNom = texte(parsed.data.mere_nom);

  const idsParents = [pereId, mereId].filter(Boolean) as string[];
  if (idsParents.length) {
    const { data: parents } = await admin
      .from("people")
      .select("id, nom, prenoms, surnom, generation, par_alliance, branch_id")
      .in("id", idsParents);

    const niveaux = (parents ?? [])
      .map((p) => p.generation)
      .filter((g): g is number => g !== null && g !== undefined);
    if (niveaux.length) generation = Math.min(...niveaux) + 1;

    const parentDeSang = (parents ?? []).find((p) => p.par_alliance === false);
    const autreParent = (parents ?? []).find((p) => p.par_alliance !== false);
    branchIdHerite = parentDeSang?.branch_id ?? autreParent?.branch_id ?? null;

    const libelle = (p: { prenoms?: string | null; nom?: string | null; surnom?: string | null }) =>
      [p.prenoms, p.nom].filter(Boolean).join(" ") + (p.surnom ? ` « ${p.surnom} »` : "");
    if (pereId) {
      const pere = (parents ?? []).find((p) => p.id === pereId);
      if (pere) pereNom = libelle(pere) || pereNom;
    }
    if (mereId) {
      const mere = (parents ?? []).find((p) => p.id === mereId);
      if (mere) mereNom = libelle(mere) || mereNom;
    }
  }

  if (pereId && mereId) {
    const { data: union } = await admin
      .from("unions")
      .select("id")
      .eq("epoux_id", pereId)
      .eq("epouse_id", mereId)
      .maybeSingle();
    unionId = union?.id ?? null;
  }

  const telephone =
    composerTelephone(
      typeof parsed.data.indicatif === "string"
        ? parsed.data.indicatif
        : "+237",
      typeof parsed.data.telephone === "string" ? parsed.data.telephone : "",
    ) ??
    // compat si le client envoie déjà le numéro complet
    texte(parsed.data.telephone);

  const rempliParTel =
    composerTelephone(
      typeof parsed.data.rempli_par_indicatif === "string"
        ? parsed.data.rempli_par_indicatif
        : "+237",
      typeof parsed.data.rempli_par_tel === "string"
        ? parsed.data.rempli_par_tel
        : "",
    ) ?? texte(parsed.data.rempli_par_tel);

  const anneeNaissance = anneeDepuisDate(
    typeof parsed.data.date_naissance === "string"
      ? parsed.data.date_naissance
      : null,
  );

  const anneeDeces =
    parsed.data.vivant === false
      ? anneeDepuisDate(
          typeof parsed.data.date_deces === "string"
            ? parsed.data.date_deces
            : null,
        )
      : null;

  const ligne = {
    nom: texte(parsed.data.nom),
    prenoms: texte(parsed.data.prenoms),
    surnom: texte(parsed.data.surnom),
    sexe: sexeNorm,
    photo_url: texte(parsed.data.photo_url),
    annee_naissance: anneeNaissance,
    lieu_naissance: texte(parsed.data.lieu_naissance),
    vivant: parsed.data.vivant !== false,
    annee_deces: anneeDeces,
    pere_id: pereId,
    mere_id: mereId,
    pere_nom: pereNom,
    mere_nom: mereNom,
    branch_id: texte(parsed.data.branch_id) ?? branchIdHerite,
    union_id: unionId,
    generation,
    rang_fratrie: entier(parsed.data.rang_fratrie),
    conjoints: texte(parsed.data.conjoints),
    enfants: texte(parsed.data.enfants),
    telephone,
    ville: texte(parsed.data.ville),
    quartier: texte(parsed.data.quartier),
    pays: texte(parsed.data.pays) ?? "Cameroun",
    profession: texte(parsed.data.profession),
    anecdote: texte(parsed.data.anecdote),
    est_soi_meme: parsed.data.est_soi_meme !== false,
    rempli_par: texte(parsed.data.rempli_par),
    rempli_par_tel: rempliParTel,
  };

  const { data, error } = await admin
    .from("people")
    .insert(ligne)
    .select()
    .single();
  if (error) {
    console.error("register insert", error.message);
    return NextResponse.json(
      { error: "Une erreur est survenue lors de l’enregistrement." },
      { status: 500 },
    );
  }

  notifier(data).catch(() => {});

  return NextResponse.json({
    ok: true,
    id: data.id,
    generation,
    libelle: libelleGeneration(generation, data.sexe),
  });
}

async function notifier(p: {
  prenoms?: string | null;
  nom?: string | null;
  generation?: number | null;
  sexe?: string | null;
  pere_nom?: string | null;
  mere_nom?: string | null;
  ville?: string | null;
  quartier?: string | null;
  pays?: string | null;
  telephone?: string | null;
  profession?: string | null;
  est_soi_meme?: boolean | null;
  rempli_par?: string | null;
  photo_url?: string | null;
}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;

  const { count } = await admin
    .from("people")
    .select("id", { count: "exact", head: true });
  const nom = [p.prenoms, p.nom].filter(Boolean).join(" ");
  const legende = [
    `<b>${nom}</b>`,
    libelleGeneration(p.generation, p.sexe),
    p.pere_nom || p.mere_nom
      ? `Parent : ${[p.pere_nom, p.mere_nom].filter(Boolean).join(" / ")}`
      : null,
    p.ville
      ? `${p.ville}${p.quartier ? `, ${p.quartier}` : ""}, ${p.pays ?? ""}`.trim()
      : null,
    p.telephone ? `Tel : ${p.telephone}` : null,
    p.profession ? `Profession : ${p.profession}` : null,
    !p.est_soi_meme && p.rempli_par ? `Saisi par : ${p.rempli_par}` : null,
    `— fiche n°${count ?? "?"}`,
  ]
    .filter(Boolean)
    .join("\n");

  const base = `https://api.telegram.org/bot${token}`;
  const commun = { chat_id: chat, parse_mode: "HTML" as const };

  if (p.photo_url) {
    await fetch(`${base}/sendPhoto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...commun, photo: p.photo_url, caption: legende }),
    });
  } else {
    await fetch(`${base}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...commun, text: legende }),
    });
  }
}
