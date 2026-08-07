'use client';

import { useEffect, useRef, useState } from 'react';
import {
  estFemme,
  estHomme,
  libelleGeneration,
  nomComplet,
  type Personne,
} from '@/lib/lineage';
import { anneeDepuisDate, dateDepuisAnnee } from '@/lib/register-options';
import { compresserPhoto } from '@/lib/register-defaults';
import { browserClient } from '@/lib/supabaseBrowser';
import { useToast } from '@/app/components/ui/toast';

type Fiche = Record<string, any>;
type Union = Record<string, any>;
type Branche = { id: string; label: string };

const NEUF: Fiche = {
  nom: '', prenoms: '', surnom: '', sexe: '', vivant: true,
  annee_naissance: '', annee_deces: '', lieu_naissance: '',
  photo_url: '',
  pere_id: '', mere_id: '', pere_nom: '', mere_nom: '',
  branch_id: '', union_id: '', rang_fratrie: '',
  conjoints: '', enfants: '', telephone: '', ville: '', quartier: '',
  pays: 'Cameroun', profession: '', anecdote: '', biographie: '', origine_famille: '',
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
  const toast = useToast();
  const [f, setF] = useState<Fiche>(fiche ? { ...NEUF, ...fiche } : { ...NEUF });
  const [envoi, setEnvoi] = useState(false);
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const [erreur, setErreur] = useState('');
  const [apercu, setApercu] = useState<string>(fiche?.photo_url ?? '');
  const fichierRef = useRef<HTMLInputElement>(null);
  const creation = !fiche;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  const hommes = gens.filter((p) => estHomme(p.sexe) && p.id !== f.id);
  const femmes = gens.filter((p) => estFemme(p.sexe) && p.id !== f.id);
  // Personnes sans sexe connu : proposées dans les deux listes pour ne pas
  // masquer une mère / un père mal renseigné.
  const indeterminees = gens.filter(
    (p) => !estHomme(p.sexe) && !estFemme(p.sexe) && p.id !== f.id,
  );
  const optionsPeres = [...hommes, ...indeterminees];
  const optionsMeres = [...femmes, ...indeterminees];

  function choisirParent(role: 'pere' | 'mere', id: string) {
    if (role === 'pere') {
      const p = gens.find((x) => x.id === id);
      setF((prev) => ({
        ...prev,
        pere_id: id,
        pere_nom: id && p ? nomComplet(p) : id ? prev.pere_nom : '',
      }));
      return;
    }
    const p = gens.find((x) => x.id === id);
    setF((prev) => ({
      ...prev,
      mere_id: id,
      mere_nom: id && p ? nomComplet(p) : id ? prev.mere_nom : '',
    }));
  }

  async function choisirPhoto(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return;
    setEnvoiPhoto(true);
    setErreur('');
    try {
      const blob = await compresserPhoto(file);
      setApercu(URL.createObjectURL(blob));
      const chemin = `admin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await browserClient.storage
        .from('photos')
        .upload(chemin, blob, { contentType: 'image/jpeg', upsert: false });
      if (error) throw error;
      const { data } = browserClient.storage.from('photos').getPublicUrl(chemin);
      set('photo_url', data.publicUrl);
      toast.success('Photo mise à jour.', 'Photo');
    } catch {
      setErreur("La photo n'a pas pu être envoyée. Réessayez ou continuez sans.");
      toast.error("Échec de l'envoi de la photo.");
    } finally {
      setEnvoiPhoto(false);
      if (fichierRef.current) fichierRef.current.value = '';
    }
  }

  async function enregistrer() {
    if (!f.nom?.trim()) { setErreur('Le nom est obligatoire.'); return; }
    setEnvoi(true); setErreur('');

    const pere = f.pere_id ? gens.find((p) => p.id === f.pere_id) : null;
    const mere = f.mere_id ? gens.find((p) => p.id === f.mere_id) : null;

    const corps = {
      ...f,
      annee_naissance: f.annee_naissance ? Number(f.annee_naissance) : null,
      annee_deces: f.vivant === false && f.annee_deces ? Number(f.annee_deces) : null,
      rang_fratrie: f.rang_fratrie ? Number(f.rang_fratrie) : null,
      photo_url: f.photo_url || null,
      pere_nom: f.pere_id ? (pere ? nomComplet(pere) : f.pere_nom || null) : (f.pere_nom || null),
      mere_nom: f.mere_id ? (mere ? nomComplet(mere) : f.mere_nom || null) : (f.mere_nom || null),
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
      toast.success(
        creation
          ? `${f.nom} ${f.prenoms ?? ''} a été ajouté(e) à l’arbre.`
          : `Les modifications de ${f.nom} ${f.prenoms ?? ''} sont enregistrées.`,
        creation ? 'Fiche créée' : 'Fiche mise à jour',
      );
      onEnregistre();
    } catch (e: any) {
      setErreur(e.message ?? "L'enregistrement a échoué.");
      toast.fromError(e, "L'enregistrement a échoué.");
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
      toast.success('La fiche a été supprimée.', 'Supprimée');
      onEnregistre();
    } catch (e: any) {
      setErreur(e.message);
      toast.fromError(e, 'Suppression impossible.');
    } finally {
      setEnvoi(false);
    }
  }

  const dateNaissance = dateDepuisAnnee(f.annee_naissance);
  const dateDeces = dateDepuisAnnee(f.annee_deces);

  return (
    <div className="voile" onClick={(e) => e.target === e.currentTarget && onFerme()}>
      <div className="tiroir" role="dialog" aria-modal="true" aria-label={creation ? 'Nouvelle fiche' : 'Éditer la fiche'}>
        <div className="tiroir-entete">
          <h2 className="tiroir-titre">{creation ? 'Nouvelle fiche' : `${f.nom} ${f.prenoms ?? ''}`}</h2>
          <button className="fermer" onClick={onFerme} aria-label="Fermer">×</button>
        </div>
        <div className="tiroir-corps">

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

          <div className="champ">
            <label>Photo</label>
            <div className="photo-zone">
              {apercu || f.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={apercu || f.photo_url}
                  alt=""
                  className="vignette"
                />
              ) : (
                <div className="placeholder">+</div>
              )}
              <div>
                <label className="lien-fichier">
                  {envoiPhoto ? 'Envoi…' : (apercu || f.photo_url) ? 'Changer la photo' : 'Ajouter une photo'}
                  <input
                    ref={fichierRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    disabled={envoiPhoto}
                    onChange={(e) => void choisirPhoto(e.target.files?.[0])}
                  />
                </label>
                <small>Compressée automatiquement · JPEG</small>
                {(apercu || f.photo_url) && (
                  <button
                    type="button"
                    className="lien-fichier"
                    style={{ display: 'block', marginTop: 6, background: 'none', border: 'none', padding: 0 }}
                    onClick={() => {
                      setApercu('');
                      set('photo_url', '');
                    }}
                  >
                    Retirer la photo
                  </button>
                )}
              </div>
            </div>
          </div>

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
              <button type="button" aria-pressed={f.sexe === 'M' || f.sexe === 'Homme'} onClick={() => set('sexe', 'M')}>Homme</button>
              <button type="button" aria-pressed={f.sexe === 'F' || f.sexe === 'Femme'} onClick={() => set('sexe', 'F')}>Femme</button>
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
              <label>
                Date de naissance
                <span className="aide">Calendrier — seule l’année est conservée</span>
              </label>
              <input
                type="date"
                value={dateNaissance}
                min="1850-01-01"
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => set('annee_naissance', anneeDepuisDate(e.target.value) ?? '')}
              />
            </div>
            {!f.vivant && (
              <div className="champ">
                <label>
                  Date du décès
                  <span className="aide">Calendrier — seule l’année est conservée</span>
                </label>
                <input
                  type="date"
                  value={dateDeces}
                  min="1850-01-01"
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => set('annee_deces', anneeDepuisDate(e.target.value) ?? '')}
                />
              </div>
            )}
          </div>
          <div className="champ">
            <label>Lieu de naissance</label>
            <input type="text" value={f.lieu_naissance ?? ''} onChange={(e) => set('lieu_naissance', e.target.value)} />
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
            <select value={f.pere_id ?? ''} onChange={(e) => choisirParent('pere', e.target.value)}>
              <option value="">— Aucun / hors famille —</option>
              {optionsPeres.map((p) => (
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
            <select value={f.mere_id ?? ''} onChange={(e) => choisirParent('mere', e.target.value)}>
              <option value="">— Aucune / hors famille —</option>
              {optionsMeres.map((p) => (
                <option key={p.id} value={p.id}>
                  {nomComplet(p)}{p.generation != null ? ` (gén. ${p.generation})` : ' (alliance)'}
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
          <div className="champ">
            <label>Biographie <span className="aide">Récit plus long — utile pour les épouses et aînés</span></label>
            <textarea value={f.biographie ?? ''} onChange={(e) => set('biographie', e.target.value)} />
          </div>
          <div className="champ">
            <label>Famille d’origine</label>
            <input type="text" value={f.origine_famille ?? ''} onChange={(e) => set('origine_famille', e.target.value)} />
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
        </div>

        <div className="tiroir-actions">
          <button className="principal" onClick={() => void enregistrer()} disabled={envoi || envoiPhoto}>
            {envoi ? 'Enregistrement…' : creation ? 'Créer la fiche' : 'Enregistrer les modifications'}
          </button>
          {!creation && (
            <button className="secondaire" style={{ color: 'var(--kola)' }} onClick={() => void supprimer()} disabled={envoi}>
              Supprimer cette fiche
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
