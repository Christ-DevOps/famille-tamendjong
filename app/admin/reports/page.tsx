'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  FileSpreadsheet,
  FileText,
  FileJson,
  FileDown,
  AlertTriangle,
} from 'lucide-react';
import type { RapportJson } from '@/lib/reports/json';
import AdminShell from '@/app/components/admin/AdminShell';

export default function RapportsAdmin() {
  const router = useRouter();
  const [rapport, setRapport] = useState<RapportJson | null>(null);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);

  async function charger() {
    setChargement(true); setErreur('');
    try {
      const r = await fetch('/api/reports/json');
      if (r.status === 401) { router.replace('/admin/login'); return; }
      if (!r.ok) throw new Error();
      setRapport(await r.json());
    } catch {
      setErreur('Connexion impossible. Vérifiez votre réseau.');
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => { void charger(); }, []);

  async function deconnexion() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
  }

  function telechargerJson() {
    if (!rapport) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(rapport, null, 2)], { type: 'application/json' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `famille-tamendjong-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (chargement && !rapport) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#0a1d38] p-6 text-white">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-transparent border-t-[#e4b94f]" />
        <p className="text-sm text-white/80">{erreur || 'Chargement des rapports…'}</p>
      </div>
    );
  }

  if (!rapport) {
    return (
      <AdminShell title="Rapports" onLogout={() => void deconnexion()}>
        <main className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{erreur || 'Rapport indisponible.'}</span>
          </div>
        </main>
      </AdminShell>
    );
  }

  const { statistiques: s } = rapport;

  const actions = (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
      <a
        href="/api/reports/pdf"
        download
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <FileDown className="h-4 w-4 text-amber-400" />
        <span className="hidden xl:inline">PDF</span>
      </a>
      <a
        href="/api/reports/excel"
        download
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
        <span className="hidden xl:inline">Excel</span>
      </a>
      <a
        href="/api/reports/word"
        download
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <FileText className="h-4 w-4 text-blue-400" />
        <span className="hidden xl:inline">Word</span>
      </a>
      <button
        type="button"
        onClick={telechargerJson}
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <FileJson className="h-4 w-4 text-purple-300" />
        <span className="hidden xl:inline">JSON</span>
      </button>
    </div>
  );

  return (
    <AdminShell
      title="Rapports"
      subtitle="Exports officiels & statistiques"
      onLogout={() => void deconnexion()}
      actions={actions}
      badge={(
        <span className="hidden items-center gap-1 rounded-full border border-[#e4b94f]/30 bg-[#e4b94f]/20 px-2.5 py-0.5 text-xs font-semibold text-[#e4b94f] sm:inline-flex">
          <BarChart3 className="h-3 w-3" /> {s.totalMembres} fiches
        </span>
      )}
    >
      <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
        <p className="mb-5 text-sm text-slate-500">
          Généré le {new Date(rapport.genere_le).toLocaleString('fr-FR')}.
          Téléchargez vos rapports officiels au format PDF, Excel, Word ou JSON.
        </p>

        <div className="mb-8 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {[
            { n: s.totalMembres, l: 'Fiches enregistrées' },
            { n: s.totalPhotos, l: 'Avec une photo' },
            { n: s.branches.length, l: 'Lignées représentées' },
            { n: s.parAlliance, l: 'Entrées par alliance' },
          ].map((c) => (
            <div
              key={c.l}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-2xl font-extrabold text-[#102b50] sm:text-3xl">{c.n}</p>
              <p className="mt-1 text-sm text-slate-500">{c.l}</p>
            </div>
          ))}
        </div>

        <section className="mb-8">
          <h2 className="mb-3 text-base font-bold text-slate-800 sm:text-lg">Par lignée</h2>
          <div className="space-y-2">
            {s.branches.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
              >
                <span className="min-w-0 break-words text-sm font-medium text-slate-800">{b.label}</span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#102b50]">
                  {b.nombre}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-slate-800 sm:text-lg">Par génération</h2>
          <div className="space-y-2">
            {s.generations.map((g) => (
              <div
                key={g.label}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
              >
                <span className="min-w-0 break-words text-sm font-medium text-slate-800">{g.label}</span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#102b50]">
                  {g.nombre}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </AdminShell>
  );
}
