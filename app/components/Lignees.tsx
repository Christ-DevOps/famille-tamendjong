'use client';

import { useState } from 'react';
import { nomComplet, type Personne } from '@/lib/lineage';

type Union = Record<string, any>;
type Fiche = Record<string, any>;
type Branche = { id: string; label: string };

export default function Lignees({
  unions, gens, fiches, branches, onChange, onOuvrirFiche,
}: {
  unions: Union[];
  gens: Personne[];
  fiches: Fiche[];
  branches: Branche[];
  onChange: () => void;
  onOuvrirFiche: (f: Fiche | null, prefill?: Partial<Fiche>) => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [n, setN] = useState({
    epoux_id: '', nom: '', prenoms: '', rang: '', branch_id: '', statut: 'mariee', vivant: true,
  });

  const hommes = gens.filter((p) => p.sexe !== 'F');
  const enfantsDe = (unionId: string) => fiches.filter((f) => f.union_id === unionId);

  async function creer() {
    if (!n.epoux_id) { setErreur("Choisissez l'époux."); return; }
    if (!n.nom.trim()) { setErreur("Le nom de l'épouse est obligatoire."); return; }
    setEnvoi(true); setErreur('');
    try {
      const r = await fetch('/api/admin/union', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          epoux_id: n.epoux_id,
          rang: n.rang ? Number(n.rang) : null,
          branch_id: n.branch_id || null,
          statut: n.statut,
          nouvelle_epouse: { nom: n.nom, prenoms: n.prenoms, vivant: n.vivant },
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setN({ epoux_id: n.epoux_id, nom: '', prenoms: '', rang: '', branch_id: '', statut: 'mariee', vivant: true });
      setOuvert(false);
      onChange();
    } catch (e: any) {
      setErreur(e.message ?? 'Échec');
    } finally {
      setEnvoi(false);
    }
  }

  async function changerRang(id: string, rang: string) {
    setErreur('');
    const r = await fetch(`/api/admin/union/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rang: rang ? Number(rang) : null }),
    });
    const d = await r.json();
    if (!r.ok) setErreur(d.error);
    onChange();
  }

  return (
    <div>
      <div className="info">
        Chaque mariage porte le rang de l’épouse. C’est ce qui permet de dire « enfant de la
        deuxième épouse » — une information qu’on ne peut pas déduire des seuls noms des parents.
        La polygamie se répète à chaque génération : ajoutez ici les épouses de n’importe quel
        homme de la famille, pas seulement celles de Tamendjong.
      </div>

      {erreur && <div className="erreur">{erreur}</div>}

      <button className="mini" style={{ marginBottom: 16 }} onClick={() => setOuvert(!ouvert)}>
        {ouvert ? 'Annuler' : '+ Ajouter une épouse'}
      </button>

      {ouvert && (
        <div className="carte">
          <div className="champ">
            <label>Époux *</label>
            <select value={n.epoux_id} onChange={(e) => setN({ ...n, epoux_id: e.target.value })}>
              <option value="">— Choisir —</option>
              {hommes.map((p) => (
                <option key={p.id} value={p.id}>
                  {nomComplet(p)}{p.generation != null ? ` (gén. ${p.generation})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="duo">
            <div className="champ">
              <label>Nom de l’épouse *</label>
              <input type="text" value={n.nom} onChange={(e) => setN({ ...n, nom: e.target.value })} />
            </div>
            <div className="champ">
              <label>Prénoms</label>
              <input type="text" value={n.prenoms} onChange={(e) => setN({ ...n, prenoms: e.target.value })} />
            </div>
          </div>
          <div className="duo">
            <div className="champ">
              <label>Rang <span className="aide">1 = première épouse</span></label>
              <input type="number" min={1} max={20} value={n.rang}
                     onChange={(e) => setN({ ...n, rang: e.target.value })} />
            </div>
            <div className="champ">
              <label>Lignée</label>
              <select value={n.branch_id} onChange={(e) => setN({ ...n, branch_id: e.target.value })}>
                <option value="">— Aucune —</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>
            </div>
          </div>
          <div className="champ">
            <label>Elle est</label>
            <div className="segments">
              <button type="button" aria-pressed={n.vivant} onClick={() => setN({ ...n, vivant: true })}>En vie</button>
              <button type="button" aria-pressed={!n.vivant} onClick={() => setN({ ...n, vivant: false })}>Décédée</button>
            </div>
          </div>
          <button className="principal" onClick={creer} disabled={envoi}>
            {envoi ? 'Création…' : 'Créer le mariage'}
          </button>
        </div>
      )}

      {unions.map((u) => {
        const enfants = enfantsDe(u.id);
        return (
          <div className="carte" key={u.id}>
            <div className="carte-entete">
              <strong>{u.epouse ?? 'Épouse inconnue'}</strong>
              {u.rang && <span className="rang-puce">{u.rang}ᵉ épouse</span>}
            </div>
            <div style={{ fontSize: 14, color: 'var(--ndop-500)' }}>
              Épouse de {u.epoux} · {enfants.length} enfant{enfants.length > 1 ? 's' : ''} enregistré
              {enfants.length > 1 ? 's' : ''}
            </div>

            {enfants.length > 0 && (
              <p className="enfants-liste">
                {enfants.map((e) => `${e.nom} ${e.prenoms ?? ''}`.trim()).join(' · ')}
              </p>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                className="mini"
                onClick={() =>
                  onOuvrirFiche(null, {
                    pere_id: u.epoux_id,
                    mere_id: u.epouse_id ?? '',
                    union_id: u.id,
                    branch_id: u.branch_id ?? '',
                  })
                }
              >
                + Ajouter un enfant de cette épouse
              </button>
              <label style={{ fontSize: 14, color: 'var(--ndop-500)' }}>
                Rang
                <input
                  type="number" min={1} max={20} defaultValue={u.rang ?? ''}
                  onBlur={(e) => e.target.value !== String(u.rang ?? '') && changerRang(u.id, e.target.value)}
                  style={{ width: 70, minHeight: 40, marginLeft: 8, display: 'inline-block' }}
                />
              </label>
            </div>
          </div>
        );
      })}

      {unions.length === 0 && (
        <p style={{ color: 'var(--ndop-500)' }}>
          Aucun mariage enregistré. Lancez d’abord migration-complete.sql.
        </p>
      )}
    </div>
  );
}
