import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/** Liste publique de la succession (actifs uniquement). */
export async function GET() {
  const [{ data: entries, error: e1 }, { data: branches }] = await Promise.all([
    admin
      .from('succession_entries')
      .select('*')
      .eq('actif', true)
      .order('ordre', { ascending: true }),
    admin.from('branches').select('id,label,ordre,photo_url,biographie,couleur,successseur_person_id').order('ordre'),
  ]);

  if (e1) {
    return NextResponse.json(
      { error: 'Lecture impossible. Exécutez migrations/heritage_phase1.sql.', detail: e1.message },
      { status: 500 },
    );
  }

  const personIds = [
    ...new Set((entries ?? []).map((e) => e.person_id).filter(Boolean) as string[]),
  ];
  let people: Record<string, { nom: string; prenoms: string | null; photo_url: string | null }> = {};
  if (personIds.length) {
    const { data } = await admin.from('people').select('id,nom,prenoms,photo_url').in('id', personIds);
    people = Object.fromEntries((data ?? []).map((p) => [p.id, p]));
  }

  const brancheMap = Object.fromEntries((branches ?? []).map((b) => [b.id, b]));

  const enriched = (entries ?? []).map((e) => ({
    ...e,
    branche_label: e.branch_id ? brancheMap[e.branch_id]?.label ?? null : null,
    person_nom: e.person_id
      ? [people[e.person_id]?.prenoms, people[e.person_id]?.nom].filter(Boolean).join(' ')
      : e.nom_affiche,
    photo_url: e.photo_url || (e.person_id ? people[e.person_id]?.photo_url : null),
  }));

  return NextResponse.json({
    entries: enriched,
    branches: branches ?? [],
  });
}
