'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Calendar, MapPin, Share2 } from 'lucide-react';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { formatDateFr, labelCategorie, type NewsArticle } from '@/lib/news';

export default function ArticlePage() {
  const params = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (!params?.slug) return;
    fetch(`/api/news/${params.slug}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('Article introuvable.');
        return r.json();
      })
      .then((d) => setArticle(d.article))
      .catch((e) => setErreur(e.message));
  }, [params?.slug]);

  async function partager() {
    if (!article) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.excerpt ?? '', url });
      } else {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      /* annulé */
    }
  }

  return (
    <div className="min-h-dvh bg-cotton">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/actualites" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo">
          <ArrowLeft className="h-4 w-4" /> Retour aux actualités
        </Link>

        {erreur && (
          <div className="mt-8 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">{erreur}</div>
        )}

        {!article && !erreur && (
          <div className="mt-10 h-64 animate-pulse rounded-2xl bg-white" />
        )}

        {article && (
          <article className="mt-6">
            <span className="text-xs font-bold uppercase tracking-wide text-gold-hover">
              {labelCategorie(article.category)}
            </span>
            <h1 className="mt-2 text-3xl font-bold leading-tight text-indigo sm:text-4xl">
              {article.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
              {article.lieu && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {article.lieu}
                </span>
              )}
              {article.published_at && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> {formatDateFr(article.published_at)}
                </span>
              )}
              {article.author_name && <span>Par {article.author_name}</span>}
              <button
                type="button"
                onClick={() => void partager()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-sm font-semibold text-indigo"
              >
                <Share2 className="h-4 w-4" /> Partager
              </button>
            </div>

            {article.cover_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={article.cover_url}
                alt=""
                className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover shadow-sm"
              />
            )}

            {article.excerpt && (
              <p className="mt-6 text-lg font-medium text-indigo/90">{article.excerpt}</p>
            )}

            <div className="prose-family mt-8 whitespace-pre-wrap text-base leading-relaxed text-ink/90">
              {article.body}
            </div>

            {Array.isArray(article.gallery) && article.gallery.length > 0 && (
              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {article.gallery.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={url} src={url} alt="" className="aspect-square rounded-xl object-cover" loading="lazy" />
                ))}
              </div>
            )}
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
}
