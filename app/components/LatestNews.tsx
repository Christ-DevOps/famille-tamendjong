'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Newspaper } from 'lucide-react';
import { formatDateFr, labelCategorie, type NewsArticle } from '@/lib/news';

export default function LatestNews() {
  const [articles, setArticles] = useState<Pick<NewsArticle, 'id' | 'title' | 'slug' | 'excerpt' | 'cover_url' | 'category' | 'published_at' | 'lieu'>[]>([]);

  useEffect(() => {
    fetch('/api/news?limit=3')
      .then((r) => (r.ok ? r.json() : { articles: [] }))
      .then((d) => setArticles(d.articles ?? []))
      .catch(() => {});
  }, []);

  return (
    <section id="actualites" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-hover">
              Centre d&apos;actualités
            </p>
            <h2 className="mt-2 text-3xl font-bold text-indigo sm:text-4xl">Dernières nouvelles</h2>
            <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
              Réunions, naissances, mariages, distinctions — tout ce qui unit la famille.
            </p>
          </div>
          <Link
            href="/actualites"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo px-5 text-sm font-bold text-white hover:bg-navy"
          >
            Toutes les actualités
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-cotton px-6 py-12 text-center">
            <Newspaper className="mx-auto h-10 w-10 text-indigo/40" />
            <p className="mt-3 font-semibold text-indigo">Les annonces familiales arriveront ici</p>
            <p className="mt-1 text-sm text-muted">
              L&apos;administrateur publiera bientôt les prochaines nouvelles depuis la console.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.id}
                href={`/actualites/${a.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-cotton shadow-sm transition hover:border-gold/50 hover:shadow-md"
              >
                <div className="aspect-[16/10] bg-indigo-soft">
                  {a.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.cover_url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-indigo/30">
                      <Newspaper className="h-12 w-12" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-bold uppercase tracking-wide text-gold-hover">
                    {labelCategorie(a.category)}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-indigo group-hover:underline">
                    {a.title}
                  </h3>
                  {a.excerpt && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{a.excerpt}</p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-3 pt-4 text-xs text-muted">
                    {a.lieu && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {a.lieu}
                      </span>
                    )}
                    {a.published_at && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {formatDateFr(a.published_at)}
                      </span>
                    )}
                  </div>
                  <span className="mt-3 text-sm font-bold text-indigo">Lire →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
