'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  GitFork,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  SlidersHorizontal,
  BarChart3,
  ShieldCheck,
  Printer,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { libelleGeneration, libelleParent } from '@/lib/lineage';
import EditeurFiche from '../components/EditeurFiche';
import Lignees from '../components/Lignees';
import AdminShell from '../components/admin/AdminShell';
import FicheCard from '../components/admin/FicheCard';

type Fiche = Record<string, any>;
type Branche = { id: string; label: string };

function KpiCard({
  label,
  value,
  hint,
  icon,
  accent = 'text-[#e4b94f]',
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-300">{label}</span>
        <span className={accent}>{icon}</span>
      </div>
      <p className={`mt-2 text-2xl font-extrabold sm:text-3xl ${accent.includes('amber') ? accent : 'text-white'}`}>
        {value}
      </p>
      <p className="mt-auto pt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

export default function Admin() {
  return (
    <Suspense fallback={
      <div className="flex min-h-dvh items-center justify-center bg-[#0a1d38] text-white">
        <p className="animate-pulse text-sm">Chargement…</p>
      </div>
    }>
      <AdminConsole />
    </Suspense>
  );
}

function AdminConsole() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [onglet, setOnglet] = useState<'fiches' | 'lignees'>(
    searchParams.get('onglet') === 'lignees' ? 'lignees' : 'fiches',
  );

  const [fiches, setFiches] = useState<Fiche[]>([]);
  const [branches, setBranches] = useState<Branche[]>([]);
  const [unions, setUnions] = useState<Fiche[]>([]);
  const [problemes, setProblemes] = useState<Fiche[]>([]);

  const [recherche, setRecherche] = useState('');
  const [filtreGen, setFiltreGen] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);

  const [editee, setEditee] = useState<Fiche | null | undefined>(undefined);

  async function charger() {
    setChargement(true);
    setErreur('');
    try {
      const r = await fetch('/api/admin/data');
      if (r.status === 401) { router.replace('/admin/login'); return; }
      if (!r.ok) throw new Error();
      const d = await r.json();
      setFiches(d.people ?? []);
      setBranches(d.branches ?? []);
      setUnions(d.unions ?? []);
      setProblemes(d.problemes ?? []);
    } catch {
      setErreur('Connexion impossible. Vérifiez votre réseau.');
    } finally {
      setChargement(false);
    }
  }

  async function deconnexion() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
  }

  useEffect(() => {
    void charger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (searchParams.get('onglet') === 'lignees') setOnglet('lignees');
  }, [searchParams]);

  useEffect(() => {
    if (editee !== undefined) return;
    const t = setInterval(() => void charger(), 30000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editee]);

  const gens = useMemo(
    () => fiches.map((p) => ({
      id: p.id, nom: p.nom, prenoms: p.prenoms, surnom: p.surnom,
      sexe: p.sexe, generation: p.generation,
    })),
    [fiches],
  );

  const nomBranche = (id: string) => branches.find((b) => b.id === id)?.label ?? '';
  const nomPere = (p: Fiche) => libelleParent(p.pere_id, p.pere_nom, fiches) || '—';
  const nomMere = (p: Fiche) => libelleParent(p.mere_id, p.mere_nom, fiches) || '—';

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return fiches.filter((p) => {
      if (filtreGen !== '' && String(p.generation ?? '') !== filtreGen) return false;
      if (!q) return true;
      const pere = libelleParent(p.pere_id, p.pere_nom, fiches);
      const mere = libelleParent(p.mere_id, p.mere_nom, fiches);
      return [p.nom, p.prenoms, p.surnom, p.ville, p.pere_nom, p.mere_nom, pere, mere, p.telephone]
        .filter(Boolean).join(' ').toLowerCase().includes(q);
    });
  }, [fiches, recherche, filtreGen]);

  const aplatir = () =>
    visibles.map((p) => ({
      Nom: p.nom, Prénoms: p.prenoms, Surnom: p.surnom,
      Sexe: p.sexe === 'M' ? 'Homme' : p.sexe === 'F' ? 'Femme' : '',
      Descendance: libelleGeneration(p.generation, p.sexe),
      Génération: p.generation ?? '',
      Lignée: nomBranche(p.branch_id),
      Père: libelleParent(p.pere_id, p.pere_nom, fiches),
      Mère: libelleParent(p.mere_id, p.mere_nom, fiches),
      'Rang fratrie': p.rang_fratrie ?? '',
      'Année naissance': p.annee_naissance ?? '', 'Lieu naissance': p.lieu_naissance ?? '',
      Statut: p.vivant ? 'En vie' : 'Décédé(e)', 'Année décès': p.annee_deces ?? '',
      Conjoints: p.conjoints ?? '', Enfants: p.enfants ?? '',
      Téléphone: p.telephone ?? '', Ville: p.ville ?? '', Quartier: p.quartier ?? '',
      Pays: p.pays ?? '', Profession: p.profession ?? '', Anecdote: p.anecdote ?? '',
      Photo: p.photo_url ?? '',
      'Saisi par': p.est_soi_meme ? 'Lui/elle-même' : p.rempli_par ?? '',
      Reçu: new Date(p.created_at).toLocaleString('fr-FR'),
    }));

  function telecharger(contenu: BlobPart, nom: string, type: string) {
    const url = URL.createObjectURL(new Blob([contenu], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = nom; a.click();
    URL.revokeObjectURL(url);
  }
  const horodatage = () => new Date().toISOString().slice(0, 10);

  const exportExcel = () => {
    const c = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(c, XLSX.utils.json_to_sheet(aplatir()), 'Famille');
    XLSX.writeFile(c, `famille-tamendjong-${horodatage()}.xlsx`);
  };
  const exportWord = () => {
    const l = aplatir();
    const h = Object.keys(l[0] ?? {});
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8">
      <style>body{font-family:Georgia,serif}h1{font-size:18pt}
      table{border-collapse:collapse;width:100%;font-size:8pt}
      td,th{border:1px solid #999;padding:4px;text-align:left}th{background:#EDF0F8}</style>
      </head><body><h1>Famille Tamendjong — recensement</h1>
      <p>${l.length} fiches · ${new Date().toLocaleDateString('fr-FR')}</p>
      <table><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr>
      ${l.map((r) => `<tr>${h.map((x) => `<td>${String((r as any)[x] ?? '')}</td>`).join('')}</tr>`).join('')}
      </table></body></html>`;
    telecharger(html, `famille-tamendjong-${horodatage()}.doc`, 'application/msword');
  };

  if (chargement && fiches.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#0a1d38] p-6 text-white">
        <div className="relative mb-4 flex items-center justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-[#e4b94f]" />
          <div className="absolute font-serif text-lg font-bold text-[#e4b94f]">T</div>
        </div>
        <p className="animate-pulse text-sm font-medium text-white/80">
          Chargement de la console d&apos;administration…
        </p>
        <div className="mt-8 grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  const generations = [...new Set(fiches.map((p) => p.generation))]
    .filter((g) => g !== null && g !== undefined).sort((a, b) => a - b);

  const actions = (
    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
      <button
        type="button"
        onClick={exportExcel}
        title="Exporter en Excel"
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white transition hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
        <span className="hidden xl:inline">Excel</span>
      </button>
      <button
        type="button"
        onClick={exportWord}
        title="Exporter en Word"
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white transition hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <FileText className="h-4 w-4 text-blue-400" />
        <span className="hidden xl:inline">Word</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        title="Imprimer ou PDF"
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white transition hover:bg-white/15 sm:h-11 sm:px-2.5"
      >
        <Printer className="h-4 w-4 text-amber-400" />
        <span className="hidden xl:inline">PDF</span>
      </button>
      <Link
        href="/admin/reports"
        className="inline-flex h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white transition hover:bg-white/15 sm:h-11 sm:px-2.5"
        title="Consulter les Rapports"
      >
        <BarChart3 className="h-4 w-4 text-purple-400" />
        <span className="hidden xl:inline">Rapports</span>
      </Link>
    </div>
  );

  return (
    <AdminShell
      activeOnglet={onglet}
      onNavigateOnglet={setOnglet}
      onLogout={() => void deconnexion()}
      badge={(
        <span className="inline-flex items-center gap-1 rounded-full border border-[#e4b94f]/30 bg-[#e4b94f]/20 px-2 py-0.5 text-[10px] font-semibold text-[#e4b94f] sm:px-2.5 sm:text-xs">
          <ShieldCheck className="h-3 w-3" /> Admin
        </span>
      )}
      actions={actions}
    >
      <div className="border-b border-slate-800 bg-[#0a1d38] text-white">
        <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-6">
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Fiches"
              value={fiches.length}
              hint="Descendants recensés"
              icon={<Users className="h-5 w-5" />}
            />
            <KpiCard
              label="Lignées & Branches"
              value={branches.length}
              hint="Familles identifiées"
              icon={<GitFork className="h-5 w-5" />}
              accent="text-emerald-400"
            />
            <KpiCard
              label="Unions / Alliances"
              value={unions.length}
              hint="Époux et conjoint(e)s"
              icon={<Users className="h-5 w-5" />}
              accent="text-blue-400"
            />
            <KpiCard
              label="À corriger"
              value={problemes.length}
              hint="Anomalies détectées"
              icon={<AlertTriangle className="h-5 w-5" />}
              accent="text-amber-300"
            />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOnglet('fiches')}
              className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-all sm:flex-none sm:px-4 ${
                onglet === 'fiches'
                  ? 'bg-[#102b50] text-white shadow-md'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span className="truncate">Fiches ({fiches.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setOnglet('lignees')}
              className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-all sm:flex-none sm:px-4 ${
                onglet === 'lignees'
                  ? 'bg-[#102b50] text-white shadow-md'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <GitFork className="h-4 w-4 shrink-0" />
              <span className="truncate">Lignées ({branches.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setEditee(null)}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#e4b94f] px-4 py-2.5 text-sm font-bold text-[#102b50] shadow-sm transition hover:bg-[#c9a03a] sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Nouvelle fiche
          </button>
        </div>

        {erreur && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <span>{erreur}</span>
          </div>
        )}

        {onglet === 'lignees' ? (
          <Lignees
            unions={unions} gens={gens} fiches={fiches} branches={branches}
            onChange={() => void charger()}
            onOuvrirFiche={(f, prefill) => setEditee(f ?? (prefill as Fiche) ?? null)}
          />
        ) : (
          <>
            {problemes.length > 0 && (
              <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 shadow-sm">
                <div className="mb-1 flex items-center gap-2 font-bold">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>{problemes.length} fiche(s) nécessitent votre attention</span>
                </div>
                <ul className="mt-2 list-inside list-disc space-y-1 text-amber-800">
                  {problemes.slice(0, 4).map((p) => (
                    <li key={String(p.id ?? p.nom_complet)} className="break-words">
                      {p.nom_complet} ({p.probleme})
                    </li>
                  ))}
                </ul>
                {problemes.length > 4 && (
                  <p className="mt-2 text-amber-700">… et {problemes.length - 4} autre(s).</p>
                )}
              </div>
            )}

            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full flex-1 lg:max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  placeholder="Nom, ville, parent, téléphone…"
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  className="w-full min-h-12 rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-base outline-none transition focus:border-[#102b50] focus:bg-white focus:ring-2 focus:ring-[#102b50]/15"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block" />
                  <select
                    value={filtreGen}
                    onChange={(e) => setFiltreGen(e.target.value)}
                    className="w-full min-h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-medium outline-none focus:border-[#102b50] focus:bg-white focus:ring-2 focus:ring-[#102b50]/15 sm:min-w-[14rem]"
                  >
                    <option value="">Toutes les générations</option>
                    {generations.map((g) => (
                      <option key={g} value={String(g)}>{libelleGeneration(g, null)}</option>
                    ))}
                  </select>
                </div>
                <span className="shrink-0 text-xs font-semibold text-slate-500 sm:px-1">
                  {visibles.length} résultat{visibles.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {visibles.map((p) => (
                <FicheCard
                  key={p.id}
                  fiche={p}
                  branche={nomBranche(p.branch_id)}
                  pere={nomPere(p)}
                  mere={nomMere(p)}
                  onEdit={() => setEditee(p)}
                />
              ))}
              {visibles.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
                  <Users className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-base font-semibold text-slate-700">Aucune fiche trouvée</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Modifiez la recherche ou créez une nouvelle fiche.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditee(null)}
                    className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#e4b94f] px-4 text-sm font-bold text-[#102b50]"
                  >
                    <Plus className="h-4 w-4" />
                    Nouvelle fiche
                  </button>
                </div>
              )}
            </div>

            {/* Desktop / tablet table */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
              <div className="admin-table-scroll overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="border-b border-slate-200 bg-slate-100/95 text-xs font-semibold uppercase tracking-wider text-slate-600 backdrop-blur">
                      <th className="sticky left-0 z-20 bg-slate-100/95 py-3.5 px-4 text-center">Photo</th>
                      <th className="py-3.5 px-4">Nom & Prénoms</th>
                      <th className="py-3.5 px-4">Descendance</th>
                      <th className="py-3.5 px-4">Lignée</th>
                      <th className="py-3.5 px-4">Parents</th>
                      <th className="py-3.5 px-4">Résidence</th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibles.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() => setEditee(p)}
                        className="group cursor-pointer transition-colors hover:bg-slate-50/80"
                      >
                        <td className="sticky left-0 z-[1] bg-white py-3 px-4 text-center group-hover:bg-slate-50/80">
                          {p.photo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.photo_url}
                              alt=""
                              loading="lazy"
                              className="mx-auto h-10 w-10 rounded-full object-cover ring-2 ring-slate-200"
                            />
                          ) : (
                            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-500">
                              {p.nom?.[0] || 'T'}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 group-hover:text-[#102b50]">
                            {p.nom} {p.prenoms}
                          </div>
                          {p.surnom && <div className="text-xs font-medium text-slate-500">« {p.surnom} »</div>}
                          {!p.vivant && (
                            <span className="mt-0.5 inline-block rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600">
                              Décédé(e)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#102b50]">
                            {libelleGeneration(p.generation, p.sexe)}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700">
                          {nomBranche(p.branch_id) || '—'}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          <div><strong>P:</strong> {nomPere(p)}</div>
                          <div><strong>M:</strong> {nomMere(p)}</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          <div>{p.ville || '—'}</div>
                          <div className="text-slate-400">{p.pays || ''}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600">
                          {p.telephone || '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#102b50] group-hover:underline">
                            Éditer <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </td>
                      </tr>
                    ))}
                    {visibles.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          Aucune fiche trouvée correspondant à votre recherche.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Mobile FAB for new fiche when scrolling */}
      {onglet === 'fiches' && (
        <button
          type="button"
          onClick={() => setEditee(null)}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#e4b94f] text-[#102b50] shadow-lg shadow-[#102b50]/25 transition hover:bg-[#c9a03a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102b50] md:hidden"
          aria-label="Nouvelle fiche"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      {editee !== undefined && (
        <EditeurFiche
          fiche={editee}
          gens={gens} unions={unions} branches={branches}
          onFerme={() => setEditee(undefined)}
          onEnregistre={() => { setEditee(undefined); void charger(); }}
        />
      )}
    </AdminShell>
  );
}
