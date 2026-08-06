import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';
import {
  champsPersonne,
  denormaliserNomsParents,
  estSonPropreParent,
  recalculerArbre,
} from '@/lib/admin-mutations';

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

  const champsBruts = champsPersonne(body);
  if (estSonPropreParent(id, champsBruts)) {
    return NextResponse.json(
      { error: 'Une personne ne peut pas être son propre père ou sa propre mère.' },
      { status: 400 },
    );
  }
  if ('nom' in champsBruts && !champsBruts.nom) {
    return NextResponse.json({ error: 'Le nom est obligatoire.' }, { status: 400 });
  }

  const champs = await denormaliserNomsParents(champsBruts);

  const { data, error } = await admin.from('people').update(champs).eq('id', id).select().single();  if (error) {
    return NextResponse.json({ error: 'Mise à jour impossible.' }, { status: 500 });
  }

  const touchePereMereOuUnion = 'pere_id' in champs || 'mere_id' in champs || 'union_id' in champs;
  if (touchePereMereOuUnion) {
    const erreurRecalcul = await recalculerArbre();
    if (erreurRecalcul) {
      return NextResponse.json(
        { ok: true, person: data, avertissement: 'Fiche enregistrée, mais le recalcul des générations a échoué.' },
        { status: 207 },
      );
    }
  }

  return NextResponse.json({ ok: true, person: data });
}

/** Refuse la suppression si d'autres fiches désignent cette personne comme parent. */
export async function DELETE(req: NextRequest, { params }: Contexte) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { id } = await params;

  const { count, error: erreurComptage } = await admin
    .from('people')
    .select('id', { count: 'exact', head: true })
    .or(`pere_id.eq.${id},mere_id.eq.${id}`);

  if (erreurComptage) {
    return NextResponse.json({ error: 'Vérification impossible.' }, { status: 500 });
  }
  if (count && count > 0) {
    return NextResponse.json(
      { error: `Impossible de supprimer : ${count} fiche${count > 1 ? 's' : ''} désigne${count > 1 ? 'nt' : ''} cette personne comme parent.` },
      { status: 409 },
    );
  }

  const { error } = await admin.from('people').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: 'Suppression impossible.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
