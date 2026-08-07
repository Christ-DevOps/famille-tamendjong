import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';
import { NEWS_CATEGORIES, slugifier, type NewsCategory } from '@/lib/news';

export const dynamic = 'force-dynamic';

type Contexte = { params: Promise<{ id: string }> };
const CATEGORIES = new Set(NEWS_CATEGORIES.map((c) => c.id));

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

  const champs: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.title === 'string') champs.title = body.title.trim();
  if (typeof body.excerpt === 'string') champs.excerpt = body.excerpt.trim() || null;
  if (typeof body.body === 'string') champs.body = body.body;
  if (typeof body.cover_url === 'string') champs.cover_url = body.cover_url.trim() || null;
  if (Array.isArray(body.gallery)) champs.gallery = body.gallery.filter((x) => typeof x === 'string');
  if (typeof body.author_name === 'string') champs.author_name = body.author_name.trim() || null;
  if (typeof body.lieu === 'string') champs.lieu = body.lieu.trim() || null;
  if (typeof body.category === 'string' && CATEGORIES.has(body.category as NewsCategory)) {
    champs.category = body.category;
  }
  if (typeof body.slug === 'string' && body.slug.trim()) champs.slug = slugifier(body.slug);
  if (body.statut === 'brouillon' || body.statut === 'publie' || body.statut === 'archive') {
    champs.statut = body.statut;
    if (body.statut === 'publie' && !body.published_at) {
      champs.published_at = new Date().toISOString();
    }
  }
  if (typeof body.published_at === 'string') {
    champs.published_at = body.published_at || null;
  }

  const { data, error } = await admin.from('news_articles').update(champs).eq('id', id).select().single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, article: data });
}

export async function DELETE(req: NextRequest, { params }: Contexte) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { id } = await params;
  const { error } = await admin.from('news_articles').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
