import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/** Toutes les fiches, réservé à l'admin. Mot de passe dans l'en-tête. */
export async function GET(req: Request) {
  const passe = req.headers.get('x-admin-pass');
  if (!process.env.ADMIN_PASSWORD || passe !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Mot de passe incorrect.' }, { status: 401 });
  }

  const [{ data: people }, { data: branches }] = await Promise.all([
    admin.from('people').select('*').order('created_at', { ascending: false }),
    admin.from('branches').select('*').order('ordre'),
  ]);

  return NextResponse.json({ people: people ?? [], branches: branches ?? [] });
}
