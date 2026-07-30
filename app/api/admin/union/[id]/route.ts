import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';
import { champsUnion, recalculerArbre } from '@/lib/admin-mutations';

export const dynamic = 'force-dynamic';

type Contexte = { params: Promise<{ id: string }> };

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

  const champs = champsUnion(body);
  const { data, error } = await admin.from('unions').update(champs).eq('id', id).select().single();
  if (error) {
    return NextResponse.json({ error: 'Mise à jour impossible.' }, { status: 500 });
  }

  const erreurRecalcul = await recalculerArbre();
  if (erreurRecalcul) {
    return NextResponse.json(
      { ok: true, union: data, avertissement: 'Mariage enregistré, mais le recalcul des générations a échoué.' },
      { status: 207 },
    );
  }

  return NextResponse.json({ ok: true, union: data });
}

/** Refuse la suppression si des enfants sont rattachés à ce mariage. */
export async function DELETE(req: NextRequest, { params }: Contexte) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { id } = await params;

  const { count, error: erreurComptage } = await admin
    .from('people')
    .select('id', { count: 'exact', head: true })
    .eq('union_id', id);

  if (erreurComptage) {
    return NextResponse.json({ error: 'Vérification impossible.' }, { status: 500 });
  }
  if (count && count > 0) {
    return NextResponse.json(
      { error: `Impossible de supprimer : ${count} enfant${count > 1 ? 's' : ''} rattaché${count > 1 ? 's' : ''} à ce mariage.` },
      { status: 409 },
    );
  }

  const { error } = await admin.from('unions').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: 'Suppression impossible.' }, { status: 500 });
  }

  await recalculerArbre();
  return NextResponse.json({ ok: true });
}
