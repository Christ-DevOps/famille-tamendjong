import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';
import { champsPersonne, denormaliserNomsParents, recalculerArbre } from '@/lib/admin-mutations';

export const dynamic = 'force-dynamic';

/** Création d'une fiche depuis la console admin (aïeux, épouses, personnes décédées…). */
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

  const champs = await denormaliserNomsParents(champsPersonne(body));
  if (!champs.nom) {
    return NextResponse.json({ error: 'Le nom est obligatoire.' }, { status: 400 });
  }

  const { data, error } = await admin.from('people').insert(champs).select().single();  if (error) {
    return NextResponse.json({ error: 'Création impossible.' }, { status: 500 });
  }

  // Une fiche fraîchement créée peut déjà porter un pere_id/mere_id/union_id
  // (ex. « Ajouter un enfant de cette épouse » depuis l'onglet Lignées).
  if (champs.pere_id || champs.mere_id || champs.union_id) {
    const erreurRecalcul = await recalculerArbre();
    if (erreurRecalcul) {
      return NextResponse.json(
        { ok: true, person: data, avertissement: 'Fiche créée, mais le recalcul des générations a échoué.' },
        { status: 207 },
      );
    }
  }

  return NextResponse.json({ ok: true, person: data });
}
