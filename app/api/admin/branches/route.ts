import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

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

  const label = typeof body.label === 'string' ? body.label.trim() : '';
  if (!label) {
    return NextResponse.json({ error: 'Le nom de la lignée / épouse est obligatoire.' }, { status: 400 });
  }

  const ligne = {
    label,
    ordre: Number.isFinite(Number(body.ordre)) ? Number(body.ordre) : 99,
    note: typeof body.note === 'string' ? body.note.trim() || null : null,
    biographie: typeof body.biographie === 'string' ? body.biographie.trim() || null : null,
    photo_url: typeof body.photo_url === 'string' ? body.photo_url.trim() || null : null,
    couleur: typeof body.couleur === 'string' ? body.couleur.trim() || null : null,
  };

  const { data, error } = await admin.from('branches').insert(ligne).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, branch: data });
}
