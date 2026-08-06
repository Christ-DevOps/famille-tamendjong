'use client';

import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { libelleGeneration } from '@/lib/lineage';

type Fiche = Record<string, any>;
type Branche = { id: string; label: string };

export default function Admin() {
  const [passe, setPasse] = useState('');
  const [ouvert, setOuvert] = useState(false);
  const [fiches, setFiches] = useState<Fiche[]>([]);
  const [branches, setBranches] = useState<Branche[]>([]);
  const [recherche, setRecherche] = useState('');
  const [filtreGen, setFiltreGen] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  async function charger(mdp: string) {
    setChargement(true); setErreur('');
    try {
      const r = await fetch('/api/admin/data', { headers: { 'x-admin-pass': mdp } });
      if (r.status === 401) { setErreur('Mot de passe incorrect.'); return; }
      const d = await r.json();
      setFiches(d.people); setBranches(d.branches);
      setOuvert(true);
      sessionStorage.setItem('tamendjong.pass', mdp);
    } catch {
      setErreur('Connexion impossible. Vérifiez votre réseau.');
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    const p = sessionStorage.getItem('tamendjong.pass');
    if (p) { setPasse(p); charger(p); }
  }, []);

  // Rafraîchissement automatique pendant l'assemblée.
  useEffect(() => {
    if (!ouvert) return;
    const t = setInterval(() => charger(passe), 30000);
    return () => clearInterval(t);
  }, [ouvert, passe]);

  const nomBranche = (id: string) => branches.find((b) => b.id === id)?.label ?? '';

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return fiches.filter((p) => {
      if (filtreGen !== '' && String(p.generation ?? '') !== filtreGen) return false;
      if (!q) return true;
      return [p.nom, p.prenoms, p.surnom, p.ville, p.pere_nom, p.mere_nom, p.telephone]
        .filter(Boolean).join(' ').toLowerCase().includes(q);
    });
  }, [fiches, recherche, filtreGen]);

  /** Table à plat, en-têtes en français : ce qui part vers Excel / Word. */
  const aplatir = () =>
    visibles.map((p) => ({
      Nom: p.nom, Prénoms: p.prenoms, Surnom: p.surnom,
      Sexe: p.sexe === 'M' ? 'Homme' : p.sexe === 'F' ? 'Femme' : '',
      Descendance: libelleGeneration(p.generation, p.sexe),
      Génération: p.generation ?? '',
      Lignée: nomBranche(p.branch_id),
      Père: p.pere_nom ?? '', Mère: p.mere_nom ?? '',
      'Rang fratrie': p.rang_fratrie ?? '',
      'Année naissance': p.annee_naissance ?? '', 'Lieu naissance': p.lieu_naissance ?? '',
      Statut: p.vivant ? 'En vie' : 'Décédé(e)', 'Année décès': p.annee_deces ?? '',
      Conjoints: p.conjoints ?? '', Enfants: p.enfants ?? '',
      Téléphone: p.telephone ?? '', Ville: p.ville ?? '', Quartier: p.quartier ?? '', Pays: p.pays ?? '',
      Profession: p.profession ?? '', Anecdote: p.anecdote ?? '',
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
    const feuille = XLSX.utils.json_to_sheet(aplatir());
    const classeur = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(classeur, feuille, 'Famille');
    XLSX.writeFile(classeur, `famille-tamendjong-${horodatage()}.xlsx`);
  };

  const exportCSV = () => {
    const feuille = XLSX.utils.json_to_sheet(aplatir());
    // BOM : sans lui, Excel massacre les accents français.
    telecharger('\uFEFF' + XLSX.utils.sheet_to_csv(feuille),
      `famille-tamendjong-${horodatage()}.csv`, 'text/csv;charset=utf-8');
  };

  const exportJSON = () =>
    telecharger(JSON.stringify(visibles, null, 2),
      `famille-tamendjong-${horodatage()}.json`, 'application/json');

  /** Word ouvre proprement du HTML servi avec ce type MIME. */
  const exportWord = () => {
    const lignes = aplatir();
    const entetes = Object.keys(lignes[0] ?? {});
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8">
      <style>body{font-family:Georgia,serif}h1{font-size:18pt}
      table{border-collapse:collapse;width:100%;font-size:8pt}
      td,th{border:1px solid #999;padding:4px;text-align:left}
      th{background:#EDF0F8}</style></head><body>
      <h1>Famille Tamendjong — recensement</h1>
      <p>${lignes.length} fiches · ${new Date().toLocaleDateString('fr-FR')}</p>
      <table><tr>${entetes.map((h) => `<th>${h}</th>`).join('')}</tr>
      ${lignes.map((l) => `<tr>${entetes.map((h) => `<td>${String((l as any)[h] ?? '')}</td>`).join('')}</tr>`).join('')}
      </table></body></html>`;
    telecharger(html, `famille-tamendjong-${horodatage()}.doc`, 'application/msword');
  };

  // ---------------------------------------------------------------- CONNEXION
  if (!ouvert) {
    return (
      <main className="enveloppe" style={{ paddingTop: 70, paddingBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--police-titre), Georgia, serif', fontSize: 24 }}>
          Console de la famille
        </h1>
        {erreur && <div className="erreur">{erreur}</div>}
        <div className="champ">
          <label>Mot de passe</label>
          <input type="password" value={passe} onChange={(e) => setPasse(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && charger(passe)} />
        </div>
        <button className="principal" onClick={() => charger(passe)} disabled={chargement}>
          {chargement ? 'Vérification…' : 'Ouvrir'}
        </button>
      </main>
    );
  }

  // ---------------------------------------------------------------- TABLEAU
  const generations = [...new Set(fiches.map((p) => p.generation))]
    .filter((g) => g !== null && g !== undefined).sort((a, b) => a - b);

  return (
    <main>
      <div className="admin-barre">
        <h1>Famille Tamendjong</h1>
        <span className="compteur">{fiches.length} fiches</span>
        <button onClick={exportExcel}>Excel</button>
        <button onClick={exportCSV}>CSV</button>
        <button onClick={exportJSON}>JSON</button>
        <button onClick={exportWord}>Word</button>
        <button onClick={() => window.print()}>PDF</button>
      </div>

      <div className="admin-corps">
        <div className="outils">
          <input type="text" placeholder="Chercher un nom, une ville, un parent…"
                 value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          <select value={filtreGen} onChange={(e) => setFiltreGen(e.target.value)}>
            <option value="">Toutes les générations</option>
            {generations.map((g) => (
              <option key={g} value={String(g)}>{libelleGeneration(g, null)}</option>
            ))}
          </select>
        </div>

        <p style={{ fontSize: 14, color: 'var(--ndop-500)', margin: '0 0 12px' }}>
          {visibles.length} fiche{visibles.length > 1 ? 's' : ''} affichée
          {visibles.length > 1 ? 's' : ''} — les exports ne prennent que celles-ci.
        </p>

        <div className="tableau-cadre">
          <table>
            <thead>
              <tr>
                <th></th><th>Nom</th><th>Descendance</th><th>Lignée</th>
                <th>Père</th><th>Mère</th><th>Né(e)</th><th>Ville</th>
                <th>Téléphone</th><th>Reçu</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.id}>
                  <td>{p.photo_url ? <img src={p.photo_url} alt="" /> : null}</td>
                  <td>
                    <strong>{p.nom} {p.prenoms}</strong>
                    {p.surnom && <div style={{ color: 'var(--ndop-500)', fontSize: 12 }}>« {p.surnom} »</div>}
                    {!p.vivant && <div style={{ color: 'var(--kola)', fontSize: 12 }}>Décédé(e)</div>}
                  </td>
                  <td><span className="puce">{libelleGeneration(p.generation, p.sexe)}</span></td>
                  <td>{nomBranche(p.branch_id)}</td>
                  <td>{p.pere_nom ?? (p.pere_id ? '↳ lié' : '')}</td>
                  <td>{p.mere_nom ?? (p.mere_id ? '↳ lié' : '')}</td>
                  <td>{p.annee_naissance ?? ''}</td>
                  <td>{p.ville ?? ''}</td>
                  <td>{p.telephone ?? ''}</td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 12, color: 'var(--ndop-500)' }}>
                    {new Date(p.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
