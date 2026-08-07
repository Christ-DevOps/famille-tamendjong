import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { data, error } = await admin
    .from('succession_entries')
    .select('*')
    .order('ordre', { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entries: data ?? [] });
}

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

  const titre = typeof body.titre === 'string' ? body.titre.trim() : '';
  if (!titre) {
    return NextResponse.json({ error: 'Le titre est obligatoire.' }, { status: 400 });
  }

  const ligne = {
    titre,
    nom_affiche: typeof body.nom_affiche === 'string' ? body.nom_affiche.trim() || null : null,
    person_id: typeof body.person_id === 'string' && body.person_id ? body.person_id : null,
    branch_id: typeof body.branch_id === 'string' && body.branch_id ? body.branch_id : null,
    union_id: typeof body.union_id === 'string' && body.union_id ? body.union_id : null,
    photo_url: typeof body.photo_url === 'string' ? body.photo_url.trim() || null : null,
    biographie: typeof body.biographie === 'string' ? body.biographie.trim() || null : null,
    resume: typeof body.resume === 'string' ? body.resume.trim() || null : null,
    date_nomination: typeof body.date_nomination === 'string' && body.date_nomination
      ? body.date_nomination
      : null,
    ordre: Number.isFinite(Number(body.ordre)) ? Number(body.ordre) : 0,
    statut: body.statut === 'actuel' || body.statut === 'designe' ? body.statut : 'historique',
    actif: body.actif !== false,
  };

  const { data, error } = await admin.from('succession_entries').insert(ligne).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, entry: data });
}
