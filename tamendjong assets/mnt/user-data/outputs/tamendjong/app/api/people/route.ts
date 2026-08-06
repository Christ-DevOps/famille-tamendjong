import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/**
 * Liste publique pour les menus « Qui est votre père / votre mère ? ».
 * On ne renvoie QUE les champs nécessaires — jamais les téléphones,
 * jamais les anecdotes.
 */
export async function GET() {
  const [{ data: people, error: e1 }, { data: branches, error: e2 }] = await Promise.all([
    admin
      .from('people')
      .select('id,nom,prenoms,surnom,sexe,generation,annee_naissance')
      .neq('statut', 'rejete')
      .order('generation', { ascending: true, nullsFirst: false })
      .order('nom'),
    admin.from('branches').select('id,label,ordre').order('ordre'),
  ]);

  if (e1 || e2) {
    return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 });
  }

  return NextResponse.json(
    { people, branches },
    { headers: { 'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=120' } }
  );
}
