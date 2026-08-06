'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Users, 
  GitFork, 
  FileSpreadsheet, 
  FileText, 
  FileCode, 
  LogOut, 
  Plus, 
  Search, 
  SlidersHorizontal,
  BarChart3,
  ShieldCheck,
  Download,
  Printer,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { libelleGeneration, libelleParent } from '@/lib/lineage';
import EditeurFiche from '../components/EditeurFiche';
import Lignees from '../components/Lignees';
import Logo from '../components/Logo';
type Fiche = Record<string, any>;
type Branche = { id: string; label: string };

export default function Admin() {
  const router = useRouter();
  const [onglet, setOnglet] = useState<'fiches' | 'lignees'>('fiches');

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
  }, []);

  useEffect(() => {
    if (editee !== undefined) return;
    const t = setInterval(() => void charger(), 30000);
    return () => clearInterval(t);
  }, [editee]);

  const gens = useMemo(
    () => fiches.map((p) => ({
      id: p.id, nom: p.nom, prenoms: p.prenoms, surnom: p.surnom,
      sexe: p.sexe, generation: p.generation,
    })),
    [fiches]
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
  const exportCSV = () =>
    telecharger('\uFEFF' + XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(aplatir())),
      `famille-tamendjong-${horodatage()}.csv`, 'text/csv;charset=utf-8');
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
      <div className="min-h-screen bg-[#0a1d38] flex flex-col items-center justify-center p-6 text-white">
        <div className="relative flex items-center justify-center mb-4">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-[#e4b94f]"></div>
          <div className="absolute font-serif text-lg font-bold text-[#e4b94f]">T</div>
        </div>
        <p className="text-sm font-medium text-white/80 animate-pulse">Chargement de la console d&apos;administration...</p>
      </div>
    );
  }

  const generations = [...new Set(fiches.map((p) => p.generation))]
    .filter((g) => g !== null && g !== undefined).sort((a, b) => a - b);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased">
      {/* --- PROFESSIONAL ADMIN NAVBAR --- */}
      <header className="sticky top-0 z-30 border-b border-slate-800/20 bg-[#102b50] text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <Logo size={36} priority />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
                  Console Tamendjong
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e4b94f]/20 px-2.5 py-0.5 text-xs font-semibold text-[#e4b94f] border border-[#e4b94f]/30">
                  <ShieldCheck className="h-3 w-3" /> Admin
                </span>
              </div>
              <p className="hidden text-xs text-slate-300 sm:block">Gestion généalogique & recensements</p>
            </div>
          </div>

          {/* Quick Metrics & Actions Toolbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white md:inline-flex">
              <Users className="h-4 w-4 text-[#e4b94f]" />
              <strong>{fiches.length}</strong> Fiches actives
            </span>

            {/* Export Dropdown / Buttons */}
            <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
              <button 
                onClick={exportExcel}
                title="Exporter en Excel"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden lg:inline">Excel</span>
              </button>

              <button 
                onClick={exportWord}
                title="Exporter en Word"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
              >
                <FileText className="h-3.5 w-3.5 text-blue-400" />
                <span className="hidden lg:inline">Word</span>
              </button>

              <button 
                onClick={() => window.print()}
                title="Imprimer ou PDF"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
              >
                <Printer className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden lg:inline">PDF</span>
              </button>

              <Link 
                href="/admin/reports"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
                title="Consulter les Rapports"
              >
                <BarChart3 className="h-3.5 w-3.5 text-purple-400" />
                <span className="hidden lg:inline">Rapports</span>
              </Link>
            </div>

            {/* Logout button */}
            <button
              onClick={() => void deconnexion()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      {/* --- DASHBOARD HERO STATS BAR --- */}
      <div className="bg-[#0a1d38] border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Total Fiches</span>
                <Users className="h-5 w-5 text-[#e4b94f]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">{fiches.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Descendants recensés</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Lignées & Branches</span>
                <GitFork className="h-5 w-5 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">{branches.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Familles identifiées</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Unions / Alliances</span>
                <Users className="h-5 w-5 text-blue-400" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">{unions.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Époux et conjoint(e)s</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">À corriger</span>
                <AlertTriangle className="h-5 w-5 text-amber-400" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-amber-300">{problemes.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Anomalies détectées</p>
            </div>

          </div>
        </div>
      </div>

      {/* --- MAIN ADMIN CONTENT --- */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setOnglet('fiches')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                onglet === 'fiches'
                  ? 'bg-[#102b50] text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Users className="h-4 w-4" />
              Fiches Individuelles ({fiches.length})
            </button>

            <button
              onClick={() => setOnglet('lignees')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                onglet === 'lignees'
                  ? 'bg-[#102b50] text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <GitFork className="h-4 w-4" />
              Épouses et Lignées ({branches.length})
            </button>
          </div>

          <button
            onClick={() => setEditee(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#e4b94f] hover:bg-[#c9a03a] px-4 py-2.5 text-sm font-bold text-[#102b50] shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" />
            Nouvelle Fiche
          </button>
        </div>

        {erreur && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="h-5 w-5 flex-shrink-0 text-rose-600" />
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
                <div className="flex items-center gap-2 font-bold mb-1">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>{problemes.length} fiche(s) nécessitent votre attention:</span>
                </div>
                <p className="text-amber-800">
                  {problemes.slice(0, 4).map((p) => `${p.nom_complet} (${p.probleme})`).join(' · ')}
                  {problemes.length > 4 && ` … et ${problemes.length - 4} autre(s).`}
                </p>
              </div>
            )}

            {/* Filter and Search Bar */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, ville, parent, téléphone..."
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#102b50] focus:bg-white transition-colors"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                  <select
                    value={filtreGen}
                    onChange={(e) => setFiltreGen(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#102b50] focus:bg-white"
                  >
                    <option value="">Toutes les générations</option>
                    {generations.map((g) => (
                      <option key={g} value={String(g)}>{libelleGeneration(g, null)}</option>
                    ))}
                  </select>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {visibles.length} résultat(s)
                </span>
              </div>
            </div>

            {/* Fiches Data Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                      <th className="py-3.5 px-4 w-12 text-center">Photo</th>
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
                        className="group hover:bg-slate-50/80 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 text-center">
                          {p.photo_url ? (
                            <img
                              src={p.photo_url}
                              alt=""
                              className="h-10 w-10 rounded-full object-cover ring-2 ring-slate-200 mx-auto"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-xs mx-auto">
                              {p.nom?.[0] || 'T'}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 group-hover:text-[#102b50]">
                            {p.nom} {p.prenoms}
                          </div>
                          {p.surnom && <div className="text-xs text-slate-500 font-medium">« {p.surnom} »</div>}
                          {!p.vivant && <span className="inline-block text-[11px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded mt-0.5">Décédé(e)</span>}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#102b50] border border-slate-200">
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
                        <td className="py-3 px-4 text-xs font-mono text-slate-600">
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

      {editee !== undefined && (
        <EditeurFiche
          fiche={editee}
          gens={gens} unions={unions} branches={branches}
          onFerme={() => setEditee(undefined)}
          onEnregistre={() => { setEditee(undefined); void charger(); }}
        />
      )}
    </div>
  );
}