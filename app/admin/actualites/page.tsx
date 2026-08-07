'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import AdminShell from '@/app/components/admin/AdminShell';
import { useToast } from '@/app/components/ui/toast';
import { NEWS_CATEGORIES, labelCategorie, type NewsArticle } from '@/lib/news';

const VIDE = {
  title: '',
  excerpt: '',
  body: '',
  cover_url: '',
  category: 'actualites',
  author_name: '',
  lieu: '',
  statut: 'brouillon',
  published_at: '',
};

export default function AdminActualites() {
  const router = useRouter();
  const toast = useToast();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [f, setF] = useState({ ...VIDE });
  const [editId, setEditId] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  async function charger() {
    const r = await fetch('/api/admin/news');
    if (r.status === 401) { router.replace('/admin/login'); return; }
    const d = await r.json();
    setArticles(d.articles ?? []);
  }

  useEffect(() => { void charger(); }, []);

  async function deconnexion() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
  }

  function ouvrir(a?: NewsArticle) {
    if (a) {
      setEditId(a.id);
      setF({
        title: a.title,
        excerpt: a.excerpt ?? '',
        body: a.body ?? '',
        cover_url: a.cover_url ?? '',
        category: a.category,
        author_name: a.author_name ?? '',
        lieu: a.lieu ?? '',
        statut: a.statut,
        published_at: a.published_at ? a.published_at.slice(0, 10) : '',
      });
    } else {
      setEditId(null);
      setF({ ...VIDE });
    }
    setOuvert(true);
  }

  async function enregistrer() {
    if (!f.title.trim()) { toast.warning('Le titre est obligatoire.'); return; }
    setEnvoi(true);
    try {
      const url = editId ? `/api/admin/news/${editId}` : '/api/admin/news';
      const r = await fetch(url, {
        method: editId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f,
          published_at: f.published_at ? new Date(f.published_at).toISOString() : undefined,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success(editId ? 'Article mis à jour.' : 'Article créé.');
      setOuvert(false);
      await charger();
    } catch (e: unknown) {
      toast.fromError(e, 'Échec de l’enregistrement.');
    } finally {
      setEnvoi(false);
    }
  }

  async function supprimer(id: string) {
    if (!confirm('Supprimer cet article ?')) return;
    const r = await fetch(`/api/admin/news/${id}`, { method: 'DELETE' });
    if (!r.ok) { toast.error('Suppression impossible.'); return; }
    toast.success('Article supprimé.');
    await charger();
  }

  return (
    <AdminShell title="Actualités" subtitle="Centre d’annonces familiales" onLogout={() => void deconnexion()}>
      <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{articles.length} article(s)</p>
          <button
            type="button"
            onClick={() => ouvrir()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#e4b94f] px-4 text-sm font-bold text-[#102b50]"
          >
            <Plus className="h-4 w-4" /> Nouvel article
          </button>
        </div>

        <div className="space-y-3">
          {articles.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#102b50]">
                    {labelCategorie(a.category)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {a.statut}
                  </span>
                </div>
                <h2 className="mt-1 truncate font-bold text-slate-900">{a.title}</h2>
                <p className="text-xs text-slate-500">/{a.slug}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => ouvrir(a)} className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold">
                  Éditer
                </button>
                <button type="button" onClick={() => void supprimer(a.id)} className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-rose-200 px-3 text-sm font-semibold text-rose-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {articles.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-slate-500">
              Aucun article. Créez la première annonce familiale.
            </div>
          )}
        </div>
      </main>

      {ouvert && (
        <div className="voile" onClick={(e) => e.target === e.currentTarget && setOuvert(false)}>
          <div className="tiroir" role="dialog" aria-modal="true">
            <div className="tiroir-entete">
              <h2 className="tiroir-titre">{editId ? 'Modifier l’article' : 'Nouvel article'}</h2>
              <button type="button" className="fermer" onClick={() => setOuvert(false)} aria-label="Fermer">×</button>
            </div>
            <div className="tiroir-corps space-y-3">
              <div className="champ">
                <label>Titre *</label>
                <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
              </div>
              <div className="duo">
                <div className="champ">
                  <label>Catégorie</label>
                  <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="champ">
                  <label>Statut</label>
                  <select value={f.statut} onChange={(e) => setF({ ...f, statut: e.target.value })}>
                    <option value="brouillon">Brouillon</option>
                    <option value="publie">Publié</option>
                    <option value="archive">Archivé</option>
                  </select>
                </div>
              </div>
              <div className="duo">
                <div className="champ">
                  <label>Lieu</label>
                  <input value={f.lieu} onChange={(e) => setF({ ...f, lieu: e.target.value })} placeholder="Bamena" />
                </div>
                <div className="champ">
                  <label>Date de publication</label>
                  <input type="date" value={f.published_at} onChange={(e) => setF({ ...f, published_at: e.target.value })} />
                </div>
              </div>
              <div className="champ">
                <label>Auteur</label>
                <input value={f.author_name} onChange={(e) => setF({ ...f, author_name: e.target.value })} />
              </div>
              <div className="champ">
                <label>Image de couverture (URL)</label>
                <input value={f.cover_url} onChange={(e) => setF({ ...f, cover_url: e.target.value })} placeholder="https://…" />
              </div>
              <div className="champ">
                <label>Chapeau / résumé</label>
                <textarea value={f.excerpt} onChange={(e) => setF({ ...f, excerpt: e.target.value })} />
              </div>
              <div className="champ">
                <label>Corps de l’article</label>
                <textarea style={{ minHeight: 180 }} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
              </div>
            </div>
            <div className="tiroir-actions">
              <button type="button" className="principal" disabled={envoi} onClick={() => void enregistrer()}>
                {envoi ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
