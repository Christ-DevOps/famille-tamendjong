import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

type Contexte = { params: Promise<{ id: string }> };

/** Mise à jour d'une lignée / épouse fondatrice (CRUD wives). */
export async function PATCH(req: NextRequest, { params }: Contexte) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête illisible.' }, { status: 400 });
  }

  const champs: Record<string, unknown> = {};
  if (typeof body.label === 'string') champs.label = body.label.trim();
  if (typeof body.note === 'string') champs.note = body.note.trim() || null;
  if (typeof body.biographie === 'string') champs.biographie = body.biographie.trim() || null;
  if (typeof body.photo_url === 'string') champs.photo_url = body.photo_url.trim() || null;
  if (typeof body.couleur === 'string') champs.couleur = body.couleur.trim() || null;
  if ('ordre' in body) champs.ordre = Number(body.ordre) || 0;
  if ('epouse_person_id' in body) {
    champs.epouse_person_id = typeof body.epouse_person_id === 'string' && body.epouse_person_id
      ? body.epouse_person_id
      : null;
  }
  if ('successseur_person_id' in body) {
    champs.successseur_person_id =
      typeof body.successseur_person_id === 'string' && body.successseur_person_id
        ? body.successseur_person_id
        : null;
  }

  const { data, error } = await admin.from('branches').update(champs).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, branch: data });
}

export async function DELETE(req: NextRequest, { params }: Contexte) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { id } = await params;

  const { count } = await admin
    .from('people')
    .select('id', { count: 'exact', head: true })
    .eq('branch_id', id);

  if (count && count > 0) {
    return NextResponse.json(
      { error: `Impossible : ${count} fiche(s) rattachée(s) à cette lignée.` },
      { status: 409 },
    );
  }

  const { error } = await admin.from('branches').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
