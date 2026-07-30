import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';
import { booleen, champsUnion, recalculerArbre, texte } from '@/lib/admin-mutations';

export const dynamic = 'force-dynamic';

/**
 * Crée un mariage. Si `nouvelle_epouse: {nom, prenoms}` est fourni, la fiche
 * de l'épouse est créée dans la foulée — par alliance, sans génération —
 * et rattachée au mariage. C'est la manière normale d'ajouter une épouse
 * depuis l'onglet Lignées : on ne demande jamais de créer la fiche d'abord.
 */
export async function POST(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête illisible.' }, { status: 400 });
  }

  const epouxId = texte(body.epoux_id);
  if (!epouxId) {
    return NextResponse.json({ error: "L'époux est obligatoire." }, { status: 400 });
  }

  let epouseId: string | null = null;
  let epouseNom: string | null = null;

  const nouvelleEpouse = body.nouvelle_epouse;
  if (nouvelleEpouse && typeof nouvelleEpouse === 'object') {
    const ne = nouvelleEpouse as Record<string, unknown>;
    const nom = texte(ne.nom);
    if (!nom) {
      return NextResponse.json({ error: "Le nom de l'épouse est obligatoire." }, { status: 400 });
    }
    const prenoms = texte(ne.prenoms);
    const { data: epouse, error: erreurEpouse } = await admin
      .from('people')
      .insert({
        nom,
        prenoms,
        sexe: 'F',
        par_alliance: true,
        generation: null,
        vivant: booleen(ne.vivant, true),
        branch_id: texte(body.branch_id),
        statut: 'valide',
      })
      .select()
      .single();
    if (erreurEpouse) {
      return NextResponse.json({ error: "Création de la fiche de l'épouse impossible." }, { status: 500 });
    }
    epouseId = epouse.id;
    epouseNom = [nom, prenoms].filter(Boolean).join(' ');
  }

  const champs = champsUnion(body);
  const ligne = {
    ...champs,
    epoux_id: epouxId,
    statut: typeof champs.statut === 'string' ? champs.statut : 'mariee',
    ...(epouseId ? { epouse_id: epouseId, epouse_nom: epouseNom } : {}),
  };

  const { data, error } = await admin.from('unions').insert(ligne).select().single();
  if (error) {
    return NextResponse.json({ error: 'Création du mariage impossible.' }, { status: 500 });
  }

  const erreurRecalcul = await recalculerArbre();
  if (erreurRecalcul) {
    return NextResponse.json(
      { ok: true, union: data, avertissement: 'Mariage créé, mais le recalcul des générations a échoué.' },
      { status: 207 },
    );
  }

  return NextResponse.json({ ok: true, union: data });
}
