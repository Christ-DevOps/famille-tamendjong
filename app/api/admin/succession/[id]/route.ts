import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';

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

  const champs: Record<string, unknown> = {};
  for (const cle of ['titre', 'nom_affiche', 'person_id', 'branch_id', 'union_id', 'photo_url', 'biographie', 'resume', 'date_nomination'] as const) {
    if (cle in body) {
      const v = body[cle];
      champs[cle] = typeof v === 'string' ? (v.trim() || null) : v ?? null;
    }
  }
  if ('ordre' in body) champs.ordre = Number(body.ordre) || 0;
  if (body.statut === 'actuel' || body.statut === 'historique' || body.statut === 'designe') {
    champs.statut = body.statut;
  }
  if (typeof body.actif === 'boolean') champs.actif = body.actif;

  const { data, error } = await admin.from('succession_entries').update(champs).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, entry: data });
}

export async function DELETE(req: NextRequest, { params }: Contexte) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { id } = await params;
  const { error } = await admin.from('succession_entries').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
