import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/** Toutes les fiches, réservé à l'admin. Session par cookie. */
export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }

  const [{ data: people }, { data: branches }, { data: unions }, { data: problemes }] =
    await Promise.all([
      admin.from('people').select('*').order('created_at', { ascending: false }),
      admin.from('branches').select('*').order('ordre'),
      admin.from('unions_lisibles').select('*').order('rang', { ascending: true, nullsFirst: false }),
      admin.from('fiches_a_probleme').select('*'),
    ]);

  return NextResponse.json({
    people: people ?? [],
    branches: branches ?? [],
    unions: unions ?? [],
    problemes: problemes ?? [],
  });
}
