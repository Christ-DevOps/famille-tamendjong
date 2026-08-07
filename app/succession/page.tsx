'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Crown, GitFork } from 'lucide-react';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { labelStatutSuccession, type SuccessionEntry } from '@/lib/succession';

type Branche = {
  id: string;
  label: string;
  ordre: number;
  photo_url?: string | null;
  biographie?: string | null;
  couleur?: string | null;
};

export default function SuccessionPage() {
  const [entries, setEntries] = useState<SuccessionEntry[]>([]);
  const [branches, setBranches] = useState<Branche[]>([]);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetch('/api/succession')
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Lecture impossible');
        setEntries(d.entries ?? []);
        setBranches(d.branches ?? []);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const parBranche = useMemo(() => {
    const map = new Map<string, SuccessionEntry[]>();
    for (const e of entries) {
      const cle = e.branch_id || 'general';
      if (!map.has(cle)) map.set(cle, []);
      map.get(cle)!.push(e);
    }
    return map;
  }, [entries]);

  const actuel = entries.find((e) => e.statut === 'actuel');

  return (
    <div className="min-h-dvh bg-cotton">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-hover">
          Gouvernance traditionnelle
        </p>
        <h1 className="mt-2 text-3xl font-bold text-indigo sm:text-4xl md:text-5xl">
          Succession familiale
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Documenter la lignée de Papa Tamendjong, ses épouses, et les successeurs qui portent
          la responsabilité de chaque branche — pour que la tradition ne reste pas orale seulement.
        </p>

        {erreur && (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {erreur}
            <p className="mt-2 text-amber-800">
              Exécutez <code className="rounded bg-white px-1">migrations/heritage_phase1.sql</code> dans Supabase, puis rechargez.
            </p>
          </div>
        )}

        {/* Root */}
        <div className="mt-12 rounded-3xl border border-border bg-indigo-deep p-6 text-white shadow-lg sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/20 text-gold">
              <Crown className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gold">Ancêtre fondateur</p>
              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Papa Tamendjong</h2>
              <p className="mt-2 max-w-xl text-sm text-white/70">
                Racine commune. De lui descendent les alliances et les quatre lignées principales.
              </p>
              {actuel && (
                <p className="mt-4 text-sm text-gold-soft">
                  Successeur mis en avant : <strong>{actuel.nom_affiche || actuel.person_nom || actuel.titre}</strong>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Branches / wives */}
        <section className="mt-12">
          <h2 className="flex items-center gap-2 text-xl font-bold text-indigo sm:text-2xl">
            <GitFork className="h-5 w-5" /> Épouses & lignées
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {branches.map((b) => {
              const succ = parBranche.get(b.id) ?? [];
              const actuelBranche = succ.find((s) => s.statut === 'actuel') ?? succ[0];
              return (
                <article
                  key={b.id}
                  className="rounded-2xl border border-border bg-white p-5 shadow-sm"
                  style={b.couleur ? { borderTopWidth: 4, borderTopColor: b.couleur } : undefined}
                >
                  <div className="flex gap-3">
                    {b.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={b.photo_url} alt="" className="h-14 w-14 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-soft text-sm font-bold text-indigo">
                        {b.ordre}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-bold text-indigo">{b.label}</h3>
                      {actuelBranche && (
                        <p className="mt-1 text-sm text-muted">
                          Successeur : {actuelBranche.nom_affiche || actuelBranche.person_nom || actuelBranche.titre}
                        </p>
                      )}
                    </div>
                  </div>
                  {b.biographie && (
                    <p className="mt-3 line-clamp-4 text-sm text-muted">{b.biographie}</p>
                  )}
                  {succ.length > 0 && (
                    <ol className="mt-4 space-y-2 border-t border-border pt-3">
                      {succ.map((s) => (
                        <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-medium text-slate-800">
                            {s.nom_affiche || s.person_nom || s.titre}
                          </span>
                          <span className="shrink-0 rounded-full bg-cotton px-2 py-0.5 text-[11px] font-bold text-indigo">
                            {labelStatutSuccession(s.statut)}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })}
            {branches.length === 0 && !erreur && (
              <p className="text-sm text-muted md:col-span-2">
                Les lignées apparaîtront ici une fois la base amorcée.
              </p>
            )}
          </div>
        </section>

        {/* Global timeline */}
        {entries.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-indigo sm:text-2xl">Chronologie des successeurs</h2>
            <ol className="mt-8">
              {entries
                .slice()
                .sort((a, b) => a.ordre - b.ordre)
                .map((e, i, arr) => (
                  <li key={e.id} className="flex flex-col items-center">
                    <div className="w-full max-w-md rounded-2xl border border-border bg-white px-5 py-4 text-center shadow-sm">
                      <p className="text-xs font-bold uppercase text-gold-hover">{e.titre}</p>
                      <p className="mt-1 text-lg font-bold text-indigo">
                        {e.nom_affiche || e.person_nom || '—'}
                      </p>
                      {e.resume && <p className="mt-2 text-sm text-muted">{e.resume}</p>}
                    </div>
                    {i < arr.length - 1 && (
                      <div className="my-1 text-gold" aria-hidden>↓</div>
                    )}
                  </li>
                ))}
            </ol>
          </section>
        )}

        <div className="mt-14 text-center">
          <Link href="/histoire" className="text-sm font-bold text-indigo underline">
            Lire l’histoire complète →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
