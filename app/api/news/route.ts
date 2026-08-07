import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/** Liste publique des articles publiés. */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const limit = Math.min(Number(searchParams.get('limit') ?? 20) || 20, 50);

  let q = admin
    .from('news_articles')
    .select('id,title,slug,excerpt,cover_url,category,author_name,published_at,lieu,statut')
    .eq('statut', 'publie')
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (category) q = q.eq('category', category);

  const { data, error } = await q;
  if (error) {
    return NextResponse.json(
      { error: 'Lecture impossible. Exécutez migrations/heritage_phase1.sql sur Supabase.', detail: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { articles: data ?? [] },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } },
  );
}
