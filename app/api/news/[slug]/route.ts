import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type Contexte = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, { params }: Contexte) {
  const { slug } = await params;
  const { data, error } = await admin
    .from('news_articles')
    .select('*')
    .eq('slug', slug)
    .eq('statut', 'publie')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: 'Lecture impossible.' }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Article introuvable.' }, { status: 404 });
  }
  return NextResponse.json({ article: data });
}
