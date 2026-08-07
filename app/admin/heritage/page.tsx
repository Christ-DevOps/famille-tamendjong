'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import AdminShell from '@/app/components/admin/AdminShell';
import { useToast } from '@/app/components/ui/toast';
import type { SuccessionEntry } from '@/lib/succession';

type Branche = {
  id: string;
  label: string;
  ordre: number;
  note?: string | null;
  biographie?: string | null;
  photo_url?: string | null;
  couleur?: string | null;
};

export default function AdminHeritage() {
  const router = useRouter();
  const toast = useToast();
  const [branches, setBranches] = useState<Branche[]>([]);
  const [entries, setEntries] = useState<SuccessionEntry[]>([]);
  const [onglet, setOnglet] = useState<'wives' | 'succession'>('wives');

  const [brancheForm, setBrancheForm] = useState({
    id: '', label: '', ordre: '1', note: '', biographie: '', photo_url: '', couleur: '#e4b94f',
  });
  const [succForm, setSuccForm] = useState({
    id: '', titre: '', nom_affiche: '', branch_id: '', ordre: '0',
    statut: 'historique', resume: '', biographie: '', date_nomination: '',
  });
  const [ouvertB, setOuvertB] = useState(false);
  const [ouvertS, setOuvertS] = useState(false);

  async function charger() {
    const [rData, rSucc] = await Promise.all([
      fetch('/api/admin/data'),
      fetch('/api/admin/succession'),
    ]);
    if (rData.status === 401 || rSucc.status === 401) {
      router.replace('/admin/login');
      return;
    }
    const d = await rData.json();
    const s = await rSucc.json();
    setBranches(d.branches ?? []);
    setEntries(s.entries ?? []);
  }

  useEffect(() => { void charger(); }, []);

  async function deconnexion() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
  }

  async function sauverBranche() {
    if (!brancheForm.label.trim()) { toast.warning('Le nom est obligatoire.'); return; }
    const corps = {
      label: brancheForm.label,
      ordre: Number(brancheForm.ordre) || 0,
      note: brancheForm.note,
      biographie: brancheForm.biographie,
      photo_url: brancheForm.photo_url,
      couleur: brancheForm.couleur,
    };
    const url = brancheForm.id ? `/api/admin/branches/${brancheForm.id}` : '/api/admin/branches';
    const r = await fetch(url, {
      method: brancheForm.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
    });
    const d = await r.json();
    if (!r.ok) { toast.error(d.error || 'Échec'); return; }
    toast.success('Lignée enregistrée.');
    setOuvertB(false);
    await charger();
  }

  async function supprimerBranche(id: string) {
    if (!confirm('Supprimer cette lignée ?')) return;
    const r = await fetch(`/api/admin/branches/${id}`, { method: 'DELETE' });
    const d = await r.json();
    if (!r.ok) { toast.error(d.error || 'Impossible'); return; }
    toast.success('Lignée supprimée.');
    await charger();
  }

  async function sauverSuccession() {
    if (!succForm.titre.trim()) { toast.warning('Le titre est obligatoire.'); return; }
    const corps = {
      titre: succForm.titre,
      nom_affiche: succForm.nom_affiche,
      branch_id: succForm.branch_id || null,
      ordre: Number(succForm.ordre) || 0,
      statut: succForm.statut,
      resume: succForm.resume,
      biographie: succForm.biographie,
      date_nomination: succForm.date_nomination || null,
    };
    const url = succForm.id ? `/api/admin/succession/${succForm.id}` : '/api/admin/succession';
    const r = await fetch(url, {
      method: succForm.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
    });
    const d = await r.json();
    if (!r.ok) { toast.error(d.error || 'Échec'); return; }
    toast.success('Entrée de succession enregistrée.');
    setOuvertS(false);
    await charger();
  }

  async function supprimerSucc(id: string) {
    if (!confirm('Supprimer cette entrée ?')) return;
    const r = await fetch(`/api/admin/succession/${id}`, { method: 'DELETE' });
    if (!r.ok) { toast.error('Impossible'); return; }
    toast.success('Supprimée.');
    await charger();
  }

  return (
    <AdminShell title="Héritage" subtitle="Épouses, lignées & succession" onLogout={() => void deconnexion()}>
      <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setOnglet('wives')}
            className={`min-h-12 rounded-xl px-4 text-sm font-bold ${onglet === 'wives' ? 'bg-[#102b50] text-white' : 'border border-slate-200 bg-white'}`}
          >
            Épouses / Lignées ({branches.length})
          </button>
          <button
            type="button"
            onClick={() => setOnglet('succession')}
            className={`min-h-12 rounded-xl px-4 text-sm font-bold ${onglet === 'succession' ? 'bg-[#102b50] text-white' : 'border border-slate-200 bg-white'}`}
          >
            Succession ({entries.length})
          </button>
        </div>

        {onglet === 'wives' ? (
          <>
            <button
              type="button"
              className="mb-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#e4b94f] px-4 text-sm font-bold text-[#102b50]"
              onClick={() => {
                setBrancheForm({ id: '', label: '', ordre: String(branches.length + 1), note: '', biographie: '', photo_url: '', couleur: '#e4b94f' });
                setOuvertB(true);
              }}
            >
              <Plus className="h-4 w-4" /> Ajouter une épouse / lignée
            </button>
            <div className="space-y-3">
              {branches.map((b) => (
                <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">{b.label}</h3>
                      <p className="text-xs text-slate-500">Ordre {b.ordre}</p>
                      {b.biographie && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{b.biographie}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="min-h-11 rounded-xl border px-3 text-sm font-semibold"
                        onClick={() => {
                          setBrancheForm({
                            id: b.id,
                            label: b.label,
                            ordre: String(b.ordre ?? 0),
                            note: b.note ?? '',
                            biographie: b.biographie ?? '',
                            photo_url: b.photo_url ?? '',
                            couleur: b.couleur ?? '#e4b94f',
                          });
                          setOuvertB(true);
                        }}
                      >
                        Éditer
                      </button>
                      <button type="button" className="min-h-11 rounded-xl border border-rose-200 px-3 text-rose-700" onClick={() => void supprimerBranche(b.id)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              className="mb-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#e4b94f] px-4 text-sm font-bold text-[#102b50]"
              onClick={() => {
                setSuccForm({
                  id: '', titre: 'Successeur', nom_affiche: '', branch_id: '', ordre: String(entries.length),
                  statut: 'historique', resume: '', biographie: '', date_nomination: '',
                });
                setOuvertS(true);
              }}
            >
              <Plus className="h-4 w-4" /> Ajouter un successeur
            </button>
            <div className="space-y-3">
              {entries.map((e) => (
                <div key={e.id} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500">{e.titre} · {e.statut}</p>
                    <h3 className="font-bold">{e.nom_affiche || '—'}</h3>
                    <p className="text-xs text-slate-500">Ordre {e.ordre}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="min-h-11 rounded-xl border px-3 text-sm font-semibold"
                      onClick={() => {
                        setSuccForm({
                          id: e.id,
                          titre: e.titre,
                          nom_affiche: e.nom_affiche ?? '',
                          branch_id: e.branch_id ?? '',
                          ordre: String(e.ordre),
                          statut: e.statut,
                          resume: e.resume ?? '',
                          biographie: e.biographie ?? '',
                          date_nomination: e.date_nomination ?? '',
                        });
                        setOuvertS(true);
                      }}
                    >
                      Éditer
                    </button>
                    <button type="button" className="min-h-11 rounded-xl border border-rose-200 px-3 text-rose-700" onClick={() => void supprimerSucc(e.id)}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {ouvertB && (
        <div className="voile" onClick={(e) => e.target === e.currentTarget && setOuvertB(false)}>
          <div className="tiroir">
            <div className="tiroir-entete">
              <h2 className="tiroir-titre">{brancheForm.id ? 'Éditer la lignée' : 'Nouvelle lignée'}</h2>
              <button type="button" className="fermer" onClick={() => setOuvertB(false)}>×</button>
            </div>
            <div className="tiroir-corps">
              <div className="champ"><label>Nom *</label><input value={brancheForm.label} onChange={(e) => setBrancheForm({ ...brancheForm, label: e.target.value })} /></div>
              <div className="duo">
                <div className="champ"><label>Ordre</label><input type="number" value={brancheForm.ordre} onChange={(e) => setBrancheForm({ ...brancheForm, ordre: e.target.value })} /></div>
                <div className="champ"><label>Couleur</label><input type="color" value={brancheForm.couleur} onChange={(e) => setBrancheForm({ ...brancheForm, couleur: e.target.value })} /></div>
              </div>
              <div className="champ"><label>Photo (URL)</label><input value={brancheForm.photo_url} onChange={(e) => setBrancheForm({ ...brancheForm, photo_url: e.target.value })} /></div>
              <div className="champ"><label>Note</label><input value={brancheForm.note} onChange={(e) => setBrancheForm({ ...brancheForm, note: e.target.value })} /></div>
              <div className="champ"><label>Biographie</label><textarea value={brancheForm.biographie} onChange={(e) => setBrancheForm({ ...brancheForm, biographie: e.target.value })} /></div>
            </div>
            <div className="tiroir-actions">
              <button type="button" className="principal" onClick={() => void sauverBranche()}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}

      {ouvertS && (
        <div className="voile" onClick={(e) => e.target === e.currentTarget && setOuvertS(false)}>
          <div className="tiroir">
            <div className="tiroir-entete">
              <h2 className="tiroir-titre">{succForm.id ? 'Éditer le successeur' : 'Nouveau successeur'}</h2>
              <button type="button" className="fermer" onClick={() => setOuvertS(false)}>×</button>
            </div>
            <div className="tiroir-corps">
              <div className="champ"><label>Titre / position *</label><input value={succForm.titre} onChange={(e) => setSuccForm({ ...succForm, titre: e.target.value })} /></div>
              <div className="champ"><label>Nom affiché</label><input value={succForm.nom_affiche} onChange={(e) => setSuccForm({ ...succForm, nom_affiche: e.target.value })} /></div>
              <div className="duo">
                <div className="champ">
                  <label>Lignée</label>
                  <select value={succForm.branch_id} onChange={(e) => setSuccForm({ ...succForm, branch_id: e.target.value })}>
                    <option value="">— Générale —</option>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                  </select>
                </div>
                <div className="champ">
                  <label>Statut</label>
                  <select value={succForm.statut} onChange={(e) => setSuccForm({ ...succForm, statut: e.target.value })}>
                    <option value="actuel">Actuel</option>
                    <option value="historique">Historique</option>
                    <option value="designe">Désigné</option>
                  </select>
                </div>
              </div>
              <div className="duo">
                <div className="champ"><label>Ordre</label><input type="number" value={succForm.ordre} onChange={(e) => setSuccForm({ ...succForm, ordre: e.target.value })} /></div>
                <div className="champ"><label>Date de nomination</label><input type="date" value={succForm.date_nomination} onChange={(e) => setSuccForm({ ...succForm, date_nomination: e.target.value })} /></div>
              </div>
              <div className="champ"><label>Résumé</label><input value={succForm.resume} onChange={(e) => setSuccForm({ ...succForm, resume: e.target.value })} /></div>
              <div className="champ"><label>Biographie</label><textarea value={succForm.biographie} onChange={(e) => setSuccForm({ ...succForm, biographie: e.target.value })} /></div>
            </div>
            <div className="tiroir-actions">
              <button type="button" className="principal" onClick={() => void sauverSuccession()}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
