import { NextResponse, type NextRequest } from 'next/server';
import { admin } from '@/lib/supabase';
import { estAdmin } from '@/lib/admin-auth';
import { NEWS_CATEGORIES, slugifier, type NewsCategory } from '@/lib/news';

export const dynamic = 'force-dynamic';

const CATEGORIES = new Set(NEWS_CATEGORIES.map((c) => c.id));

export async function GET(req: NextRequest) {
  if (!(await estAdmin(req))) {
    return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  }
  const { data, error } = await admin
    .from('news_articles')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ articles: data ?? [] });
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

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    return NextResponse.json({ error: 'Le titre est obligatoire.' }, { status: 400 });
  }

  const category = (typeof body.category === 'string' && CATEGORIES.has(body.category as NewsCategory)
    ? body.category
    : 'actualites') as NewsCategory;

  const statut = body.statut === 'publie' || body.statut === 'archive' ? body.statut : 'brouillon';
  const slugBase = typeof body.slug === 'string' && body.slug.trim()
    ? slugifier(body.slug)
    : slugifier(title);
  const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;

  const ligne = {
    title,
    slug,
    excerpt: typeof body.excerpt === 'string' ? body.excerpt.trim() || null : null,
    body: typeof body.body === 'string' ? body.body : '',
    cover_url: typeof body.cover_url === 'string' ? body.cover_url.trim() || null : null,
    gallery: Array.isArray(body.gallery) ? body.gallery.filter((x) => typeof x === 'string') : [],
    category,
    author_name: typeof body.author_name === 'string' ? body.author_name.trim() || null : null,
    lieu: typeof body.lieu === 'string' ? body.lieu.trim() || null : null,
    statut,
    published_at: statut === 'publie'
      ? (typeof body.published_at === 'string' && body.published_at
          ? body.published_at
          : new Date().toISOString())
      : null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await admin.from('news_articles').insert(ligne).select().single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, article: data });
}
