'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Newspaper } from 'lucide-react';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import {
  NEWS_CATEGORIES,
  formatDateFr,
  labelCategorie,
  type NewsArticle,
} from '@/lib/news';

export default function ActualitesPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [category, setCategory] = useState('');
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    setChargement(true);
    const q = category ? `?category=${category}` : '';
    fetch(`/api/news${q}`)
      .then((r) => r.json())
      .then((d) => setArticles(d.articles ?? []))
      .catch(() => setArticles([]))
      .finally(() => setChargement(false));
  }, [category]);

  const titre = useMemo(
    () => (category ? labelCategorie(category) : 'Toutes les actualités'),
    [category],
  );

  return (
    <div className="min-h-dvh bg-cotton">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-hover">
          Centre d&apos;actualités familiales
        </p>
        <h1 className="mt-2 text-3xl font-bold text-indigo sm:text-4xl md:text-5xl">
          {titre}
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Réunions, naissances, mariages, décès, distinctions et projets — pour que chaque membre reste informé.
        </p>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
              !category ? 'bg-indigo text-white' : 'bg-white text-indigo border border-border'
            }`}
          >
            Tout
          </button>
          {NEWS_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                category === c.id ? 'bg-indigo text-white' : 'bg-white text-indigo border border-border'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {chargement ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <Newspaper className="mx-auto h-12 w-12 text-indigo/30" />
            <p className="mt-4 text-lg font-bold text-indigo">Aucune publication dans cette catégorie</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {articles.map((a) => (
              <Link
                key={a.id}
                href={`/actualites/${a.slug}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition hover:border-gold/40 sm:flex-row"
              >
                <div className="aspect-[16/10] bg-indigo-soft sm:aspect-auto sm:w-44 sm:shrink-0">
                  {a.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.cover_url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full min-h-[140px] items-center justify-center text-indigo/25">
                      <Newspaper className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-bold uppercase text-gold-hover">
                    {labelCategorie(a.category)}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-indigo">{a.title}</h2>
                  {a.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{a.excerpt}</p>}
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
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
