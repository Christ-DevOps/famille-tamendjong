'use client';

import { useState } from 'react';
import { libelleGeneration, nomComplet, type Personne } from '@/lib/lineage';

type Fiche = Record<string, any>;
type Union = Record<string, any>;
type Branche = { id: string; label: string };

const NEUF: Fiche = {
  nom: '', prenoms: '', surnom: '', sexe: '', vivant: true,
  annee_naissance: '', annee_deces: '', lieu_naissance: '',
  pere_id: '', mere_id: '', pere_nom: '', mere_nom: '',
  branch_id: '', union_id: '', rang_fratrie: '',
  conjoints: '', enfants: '', telephone: '', ville: '', quartier: '',
  pays: 'Cameroun', profession: '', anecdote: '',
  par_alliance: false, statut: 'valide',
};

export default function EditeurFiche({
  fiche, gens, unions, branches, onFerme, onEnregistre,
}: {
  fiche: Fiche | null;          // null = création
  gens: Personne[];
  unions: Union[];
  branches: Branche[];
  onFerme: () => void;
  onEnregistre: () => void;
}) {
  const [f, setF] = useState<Fiche>(fiche ? { ...NEUF, ...fiche } : { ...NEUF });
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const creation = !fiche;

  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  const hommes = gens.filter((p) => p.sexe !== 'F' && p.id !== f.id);
  const femmes = gens.filter((p) => p.sexe !== 'M' && p.id !== f.id);

  async function enregistrer() {
    if (!f.nom?.trim()) { setErreur('Le nom est obligatoire.'); return; }
    setEnvoi(true); setErreur('');

    const corps = {
      ...f,
      annee_naissance: f.annee_naissance ? Number(f.annee_naissance) : null,
      annee_deces: f.annee_deces ? Number(f.annee_deces) : null,
      rang_fratrie: f.rang_fratrie ? Number(f.rang_fratrie) : null,
    };

    try {
      const url = creation ? '/api/admin/person' : `/api/admin/person/${f.id}`;
      const r = await fetch(url, {
        method: creation ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corps),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? 'Échec');
      onEnregistre();
    } catch (e: any) {
      setErreur(e.message ?? "L'enregistrement a échoué.");
    } finally {
      setEnvoi(false);
    }
  }

  async function supprimer() {
    if (!confirm(`Supprimer définitivement la fiche de ${f.nom} ${f.prenoms ?? ''} ?`)) return;
    setEnvoi(true); setErreur('');
    try {
      const r = await fetch(`/api/admin/person/${f.id}`, {
        method: 'DELETE',
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      onEnregistre();
    } catch (e: any) {
      setErreur(e.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="voile" onClick={(e) => e.target === e.currentTarget && onFerme()}>
      <div className="tiroir">
        <div className="tiroir-entete">
          <h2>{creation ? 'Nouvelle fiche' : `${f.nom} ${f.prenoms ?? ''}`}</h2>
          <button className="fermer" onClick={onFerme} aria-label="Fermer">×</button>
        </div>

        {erreur && <div className="erreur">{erreur}</div>}

        {!creation && (
          <div className="info">
            {libelleGeneration(f.generation, f.sexe)}
            {f.generation !== null && f.generation !== undefined && ` — génération ${f.generation}`}
            <br />
            La génération se recalcule automatiquement si vous changez un parent,
            et se propage à toute la descendance.
          </div>
        )}

        <section className="section">
          <h2>Identité</h2>
          <div className="duo">
            <div className="champ">
              <label>Nom *</label>
              <input type="text" value={f.nom ?? ''} onChange={(e) => set('nom', e.target.value)} />
            </div>
            <div className="champ">
              <label>Prénoms</label>
              <input type="text" value={f.prenoms ?? ''} onChange={(e) => set('prenoms', e.target.value)} />
            </div>
          </div>
          <div className="champ">
            <label>Surnom</label>
            <input type="text" value={f.surnom ?? ''} onChange={(e) => set('surnom', e.target.value)} />
          </div>
          <div className="champ">
            <label>Sexe</label>
            <div className="segments">
              <button type="button" aria-pressed={f.sexe === 'M'} onClick={() => set('sexe', 'M')}>Homme</button>
              <button type="button" aria-pressed={f.sexe === 'F'} onClick={() => set('sexe', 'F')}>Femme</button>
            </div>
          </div>
          <div className="champ">
            <label>Cette personne est</label>
            <div className="segments">
              <button type="button" aria-pressed={f.vivant} onClick={() => set('vivant', true)}>En vie</button>
              <button type="button" aria-pressed={!f.vivant} onClick={() => set('vivant', false)}>Décédée</button>
            </div>
          </div>
          <div className="duo">
            <div className="champ">
              <label>Née en</label>
              <input type="number" value={f.annee_naissance ?? ''} onChange={(e) => set('annee_naissance', e.target.value)} />
            </div>
            {!f.vivant && (
              <div className="champ">
                <label>Décédée en</label>
                <input type="number" value={f.annee_deces ?? ''} onChange={(e) => set('annee_deces', e.target.value)} />
              </div>
            )}
          </div>
        </section>

        <section className="section">
          <h2>Place dans l’arbre</h2>

          <div className="champ">
            <label>
              Entrée dans la famille
              <span className="aide">Une épouse venue d’une autre famille n’a pas de génération</span>
            </label>
            <div className="segments">
              <button type="button" aria-pressed={!f.par_alliance} onClick={() => set('par_alliance', false)}>
                Par le sang
              </button>
              <button type="button" aria-pressed={f.par_alliance} onClick={() => set('par_alliance', true)}>
                Par alliance
              </button>
            </div>
          </div>

          <div className="champ">
            <label>Père</label>
            <select value={f.pere_id ?? ''} onChange={(e) => set('pere_id', e.target.value)}>
              <option value="">— Aucun / hors famille —</option>
              {hommes.map((p) => (
                <option key={p.id} value={p.id}>
                  {nomComplet(p)}{p.generation != null ? ` (gén. ${p.generation})` : ''}
                </option>
              ))}
            </select>
            {!f.pere_id && (
              <input type="text" style={{ marginTop: 8 }} placeholder="Nom du père, écrit à la main"
                     value={f.pere_nom ?? ''} onChange={(e) => set('pere_nom', e.target.value)} />
            )}
          </div>

          <div className="champ">
            <label>Mère</label>
            <select value={f.mere_id ?? ''} onChange={(e) => set('mere_id', e.target.value)}>
              <option value="">— Aucune / hors famille —</option>
              {femmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {nomComplet(p)}{p.generation != null ? ` (gén. ${p.generation})` : ''}
                </option>
              ))}
            </select>
            {!f.mere_id && (
              <input type="text" style={{ marginTop: 8 }} placeholder="Nom de la mère, écrit à la main"
                     value={f.mere_nom ?? ''} onChange={(e) => set('mere_nom', e.target.value)} />
            )}
          </div>

          <div className="champ">
            <label>
              Issu du mariage
              <span className="aide">Précise de quelle épouse vient cette personne</span>
            </label>
            <select value={f.union_id ?? ''} onChange={(e) => set('union_id', e.target.value)}>
              <option value="">— Non précisé —</option>
              {unions.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.epoux} × {u.epouse ?? '?'}{u.rang ? ` — ${u.rang}ᵉ épouse` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="duo">
            <div className="champ">
              <label>Lignée</label>
              <select value={f.branch_id ?? ''} onChange={(e) => set('branch_id', e.target.value)}>
                <option value="">— Aucune —</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>
            </div>
            <div className="champ">
              <label>Rang fratrie</label>
              <input type="number" value={f.rang_fratrie ?? ''} onChange={(e) => set('rang_fratrie', e.target.value)} />
            </div>
          </div>
        </section>

        <section className="section">
          <h2>Foyer et contact</h2>
          <div className="champ">
            <label>Conjoint(s)</label>
            <input type="text" value={f.conjoints ?? ''} onChange={(e) => set('conjoints', e.target.value)} />
          </div>
          <div className="champ">
            <label>Enfants <span className="aide">Texte libre — sert à recoller les fiches orphelines</span></label>
            <textarea value={f.enfants ?? ''} onChange={(e) => set('enfants', e.target.value)} />
          </div>
          <div className="duo">
            <div className="champ">
              <label>Téléphone</label>
              <input type="tel" value={f.telephone ?? ''} onChange={(e) => set('telephone', e.target.value)} />
            </div>
            <div className="champ">
              <label>Ville</label>
              <input type="text" value={f.ville ?? ''} onChange={(e) => set('ville', e.target.value)} />
            </div>
          </div>
          <div className="duo">
            <div className="champ">
              <label>Quartier</label>
              <input type="text" value={f.quartier ?? ''} onChange={(e) => set('quartier', e.target.value)} />
            </div>
            <div className="champ">
              <label>Profession</label>
              <input type="text" value={f.profession ?? ''} onChange={(e) => set('profession', e.target.value)} />
            </div>
          </div>
          <div className="champ">
            <label>Mémoire de la famille</label>
            <textarea value={f.anecdote ?? ''} onChange={(e) => set('anecdote', e.target.value)} />
          </div>
        </section>

        <section className="section">
          <h2>Validation</h2>
          <div className="champ">
            <label>Statut de la fiche</label>
            <select value={f.statut ?? 'a_verifier'} onChange={(e) => set('statut', e.target.value)}>
              <option value="a_verifier">À vérifier</option>
              <option value="valide">Validée</option>
              <option value="doublon">Doublon</option>
              <option value="rejete">Rejetée</option>
            </select>
          </div>
        </section>

        <button className="principal" onClick={enregistrer} disabled={envoi}>
          {envoi ? 'Enregistrement…' : creation ? 'Créer la fiche' : 'Enregistrer les modifications'}
        </button>
        {!creation && (
          <button className="secondaire" style={{ color: 'var(--kola)' }} onClick={supprimer} disabled={envoi}>
            Supprimer cette fiche
          </button>
        )}
      </div>
    </div>
  );
}