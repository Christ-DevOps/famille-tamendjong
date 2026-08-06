'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { browserClient } from '@/lib/supabaseBrowser';
import { ANCETRE, libelleGeneration, nomComplet, type Personne } from '@/lib/lineage';

type Branche = { id: string; label: string; ordre: number };

const VIDE = {
  nom: '', prenoms: '', surnom: '', sexe: '' as '' | 'M' | 'F',
  photo_url: '', annee_naissance: '', lieu_naissance: '',
  quartier: '',
  vivant: true, annee_deces: '',
  pere_id: '', pere_nom: '', mere_id: '', mere_nom: '',
  branch_id: '', rang_fratrie: '', conjoints: '', enfants: '',
  telephone: '', ville: '', pays: 'Cameroun', profession: '', anecdote: '',
  est_soi_meme: true, rempli_par: '', rempli_par_tel: '',
};
type Formulaire = typeof VIDE;
const CLE_BROUILLON = 'tamendjong.brouillon';

/** Réduit la photo à 900px / ~120 Ko avant l'envoi. Sans ça, une photo
 *  de 6 Mo sur une connexion 3G fait abandonner la personne. */
async function compresser(fichier: File): Promise<Blob> {
  const bitmap = await createImageBitmap(fichier);
  const max = 900;
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bitmap.width * ratio);
  c.height = Math.round(bitmap.height * ratio);
  c.getContext('2d')!.drawImage(bitmap, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.72));
}

export default function Page() {
  const [f, setF] = useState<Formulaire>(VIDE);
  const [gens, setGens] = useState<Personne[]>([]);
  const [branches, setBranches] = useState<Branche[]>([]);
  const [apercu, setApercu] = useState('');
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [fini, setFini] = useState<{ libelle: string } | null>(null);
  const fichierRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Formulaire>(k: K, v: Formulaire[K]) =>
    setF((p) => ({ ...p, [k]: v }));

  // Chargement des personnes déjà connues + reprise d'un brouillon.
  useEffect(() => {
    fetch('/api/people')
      .then((r) => r.json())
      .then((d) => { setGens(d.people ?? []); setBranches(d.branches ?? []); })
      .catch(() => setErreur("Liste de la famille indisponible. Vous pouvez saisir le nom du parent à la main."));

    const b = localStorage.getItem(CLE_BROUILLON);
    if (b) { try { setF({ ...VIDE, ...JSON.parse(b) }); } catch {} }
  }, []);

  useEffect(() => {
    if (f.nom || f.prenoms) localStorage.setItem(CLE_BROUILLON, JSON.stringify(f));
  }, [f]);

  // --- Génération calculée en direct à partir des parents choisis ---
  // Une épouse entrée par alliance n'a pas de génération : on retient donc
  // le parent qui en porte une, pas simplement le premier sélectionné.
  const generation = useMemo(() => {
    const niveaux = gens
      .filter((p) => p.id === f.pere_id || p.id === f.mere_id)
      .map((p) => p.generation)
      .filter((g): g is number => g !== null && g !== undefined);
    return niveaux.length ? Math.min(...niveaux) + 1 : null;
  }, [gens, f.pere_id, f.mere_id]);

  const parGeneration = useMemo(() => {
    const groupes = new Map<string, Personne[]>();
    for (const p of gens) {
      const cle = libelleGeneration(p.generation, null).replace(/^./, (c) => c.toUpperCase());
      if (!groupes.has(cle)) groupes.set(cle, []);
      groupes.get(cle)!.push(p);
    }
    return [...groupes.entries()];
  }, [gens]);

  async function choisirPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setEnvoiPhoto(true);
    setErreur('');
    try {
      const blob = await compresser(file);
      setApercu(URL.createObjectURL(blob));
      const chemin = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await browserClient.storage
        .from('photos')
        .upload(chemin, blob, { contentType: 'image/jpeg', upsert: false });
      if (error) throw error;
      const { data } = browserClient.storage.from('photos').getPublicUrl(chemin);
      set('photo_url', data.publicUrl);
    } catch {
      setErreur("La photo n'est pas passée. Continuez sans — vous pourrez l'ajouter plus tard.");
      setApercu('');
    } finally {
      setEnvoiPhoto(false);
    }
  }

  async function enregistrer() {
    if (!f.nom.trim()) { setErreur('Le nom de famille est obligatoire.'); window.scrollTo(0, 0); return; }
    if (!f.pere_id && !f.mere_id && !f.pere_nom.trim() && !f.mere_nom.trim()) {
      setErreur('Indiquez au moins un parent : c’est ce qui relie la fiche à l’arbre.');
      window.scrollTo(0, 0); return;
    }
    setEnvoi(true); setErreur('');
    try {
      const r = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? 'Échec');
      localStorage.removeItem(CLE_BROUILLON);
      setFini({ libelle: d.libelle ?? libelleGeneration(generation, f.sexe || null) });
      window.scrollTo(0, 0);
    } catch {
      setErreur("L'envoi a échoué. Vos réponses sont gardées sur ce téléphone — réessayez dans un instant.");
      window.scrollTo(0, 0);
    } finally {
      setEnvoi(false);
    }
  }

  /** Garde la branche et le parent : on enchaîne souvent 4 frères et sœurs. */
  function suivante() {
    setF({ ...VIDE, branch_id: f.branch_id, pere_id: f.pere_id, pere_nom: f.pere_nom,
           mere_id: f.mere_id, mere_nom: f.mere_nom, est_soi_meme: false,
           rempli_par: f.rempli_par, rempli_par_tel: f.rempli_par_tel,
           ville: f.ville, quartier: f.quartier });
    setApercu(''); setFini(null); window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- CONFIRMATION
  if (fini) {
    return (
      <main className="enveloppe">
        <div className="merci">
          <div className="sceau">✓</div>
          <h2>Vous êtes dans l’arbre</h2>
          <div className="rang">{fini.libelle} de {ANCETRE}</div>
          <p>La fiche est arrivée. Un aîné la vérifiera avant l’assemblée.</p>
          <button className="principal" style={{ marginTop: 26 }} onClick={suivante}>
            Enregistrer une autre personne
          </button>
          <p style={{ fontSize: 14, marginTop: 14 }}>
            Vos parents, vos frères et sœurs, vos enfants — chaque nom manquant est une branche coupée.
          </p>
        </div>
      </main>
    );
  }

  // ---------------------------------------------------------------- FORMULAIRE
  return (
    <main className="enveloppe">
      <header className="entete">
        <p className="oeil">Bangangté · Assemblée du vendredi</p>
        <h1>Recensement de la famille Tamendjong</h1>
        <p>Depuis {ANCETRE} jusqu’à vous. Comptez trois minutes.</p>
      </header>

      {/* --- ÉLÉMENT SIGNATURE : le ruban de lignée --- */}
      <div className="ruban">
        {generation !== null ? (
          <>
            <div className="chemin">
              <span className="noeud">{ANCETRE}</span>
              {generation > 2 && (
                <>
                  <span className="fleche">→</span>
                  <span className="noeud">{generation - 1} génération{generation - 1 > 1 ? 's' : ''}</span>
                </>
              )}
              <span className="fleche">→</span>
              <span className="noeud vous">{f.prenoms || f.nom || 'vous'}</span>
            </div>
            <p className="titre-gen">{libelleGeneration(generation, f.sexe || null)}</p>
          </>
        ) : (
          <p className="attente">
            Choisissez votre père ou votre mère plus bas : votre place dans l’arbre s’affichera ici.
          </p>
        )}
      </div>

      {erreur && <div className="erreur">{erreur}</div>}

      {/* --- QUI SAISIT --- */}
      <section className="section">
        <h2>Cette fiche concerne</h2>
        <div className="segments">
          <button type="button" aria-pressed={f.est_soi_meme} onClick={() => set('est_soi_meme', true)}>
            Moi-même
          </button>
          <button type="button" aria-pressed={!f.est_soi_meme} onClick={() => set('est_soi_meme', false)}>
            Quelqu’un d’autre
          </button>
        </div>
        {!f.est_soi_meme && (
          <div style={{ marginTop: 14 }}>
            <div className="champ">
              <label>Votre nom, à vous qui remplissez</label>
              <input type="text" value={f.rempli_par} onChange={(e) => set('rempli_par', e.target.value)} />
            </div>
            <div className="champ">
              <label>Votre téléphone <span className="aide">Pour vous rappeler si un aîné a une question</span></label>
              <input type="tel" inputMode="tel" value={f.rempli_par_tel} onChange={(e) => set('rempli_par_tel', e.target.value)} />
            </div>
          </div>
        )}
      </section>

      {/* --- IDENTITÉ --- */}
      <section className="section">
        <h2>Identité</h2>
        <div className="champ">
          <label>Nom de famille <span className="oblig">*</span></label>
          <input type="text" value={f.nom} onChange={(e) => set('nom', e.target.value)} autoComplete="family-name" />
        </div>
        <div className="champ">
          <label>Prénoms</label>
          <input type="text" value={f.prenoms} onChange={(e) => set('prenoms', e.target.value)} autoComplete="given-name" />
        </div>
        <div className="champ">
          <label>Surnom <span className="aide">Le nom que la famille emploie vraiment</span></label>
          <input type="text" value={f.surnom} onChange={(e) => set('surnom', e.target.value)} />
        </div>
        <div className="champ">
          <label>Sexe</label>
          <div className="segments">
            <button type="button" aria-pressed={f.sexe === 'M'} onClick={() => set('sexe', 'M')}>Homme</button>
            <button type="button" aria-pressed={f.sexe === 'F'} onClick={() => set('sexe', 'F')}>Femme</button>
          </div>
        </div>
        <div className="champ">
          <label>Photo <span className="aide">Un portrait, ou la photo d’une photo</span></label>
          <div className="photo-zone">
            {apercu ? <img className="vignette" src={apercu} alt="" /> : <div className="placeholder">👤</div>}
            <div>
              <span className="lien-fichier" onClick={() => fichierRef.current?.click()}>
                {envoiPhoto ? 'Envoi en cours…' : apercu ? 'Changer la photo' : 'Prendre ou choisir une photo'}
              </span>
              <small>Facultatif. Réduite automatiquement pour économiser votre forfait.</small>
            </div>
            <input ref={fichierRef} type="file" accept="image/*" capture="environment"
                   onChange={choisirPhoto} style={{ display: 'none' }} />
          </div>
        </div>
      </section>

      {/* --- LE LIEN : le coeur du formulaire --- */}
      <section className="section">
        <h2>Rattachement à l’arbre</h2>
        <div className="info">
          Ne cherchez pas à dire « petit-fils » ou « arrière-petit-fils ». Nommez seulement le père
          et la mère : la place dans l’arbre se calcule toute seule.
        </div>

        <div className="champ">
          <label>Père</label>
          <select value={f.pere_id} onChange={(e) => { set('pere_id', e.target.value); if (e.target.value) set('pere_nom', ''); }}>
            <option value="">— Choisir dans la famille —</option>
            {parGeneration.map(([groupe, liste]) => (
              <optgroup key={groupe} label={groupe}>
                {liste.filter((p) => p.sexe !== 'F').map((p) => (
                  <option key={p.id} value={p.id}>{nomComplet(p)}</option>
                ))}
              </optgroup>
            ))}
          </select>
          {!f.pere_id && (
            <input type="text" style={{ marginTop: 8 }} placeholder="Ou écrivez son nom s’il n’est pas dans la liste"
                   value={f.pere_nom} onChange={(e) => set('pere_nom', e.target.value)} />
          )}
        </div>

        <div className="champ">
          <label>Mère</label>
          <select value={f.mere_id} onChange={(e) => { set('mere_id', e.target.value); if (e.target.value) set('mere_nom', ''); }}>
            <option value="">— Choisir dans la famille —</option>
            {parGeneration.map(([groupe, liste]) => (
              <optgroup key={groupe} label={groupe}>
                {liste.filter((p) => p.sexe !== 'M').map((p) => (
                  <option key={p.id} value={p.id}>{nomComplet(p)}</option>
                ))}
              </optgroup>
            ))}
          </select>
          {!f.mere_id && (
            <input type="text" style={{ marginTop: 8 }} placeholder="Ou écrivez son nom si elle n’est pas dans la liste"
                   value={f.mere_nom} onChange={(e) => set('mere_nom', e.target.value)} />
          )}
        </div>

        <div className="champ">
          <label>Lignée</label>
          <select value={f.branch_id} onChange={(e) => set('branch_id', e.target.value)}>
            <option value="">— Je ne sais pas —</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </div>

        <div className="champ">
          <label>Rang dans la fratrie <span className="aide">1 pour l’aîné, 2 pour le suivant…</span></label>
          <input type="number" inputMode="numeric" min={1} max={30} value={f.rang_fratrie}
                 onChange={(e) => set('rang_fratrie', e.target.value)} />
        </div>
      </section>

      {/* --- VIE --- */}
      <section className="section">
        <h2>Repères de vie</h2>
        <div className="champ">
          <label>Cette personne est</label>
          <div className="segments">
            <button type="button" aria-pressed={f.vivant} onClick={() => set('vivant', true)}>En vie</button>
            <button type="button" aria-pressed={!f.vivant} onClick={() => set('vivant', false)}>Décédée</button>
          </div>
        </div>
        <div className="champ">
          <label>Année de naissance <span className="aide">Une estimation vaut mieux que rien</span></label>
          <input type="number" inputMode="numeric" min={1850} max={2026} value={f.annee_naissance}
                 onChange={(e) => set('annee_naissance', e.target.value)} />
        </div>
        {!f.vivant && (
          <div className="champ">
            <label>Année du décès</label>
            <input type="number" inputMode="numeric" min={1850} max={2026} value={f.annee_deces}
                   onChange={(e) => set('annee_deces', e.target.value)} />
          </div>
        )}
        <div className="champ">
          <label>Village ou ville de naissance</label>
          <input type="text" value={f.lieu_naissance} onChange={(e) => set('lieu_naissance', e.target.value)} />
        </div>
      </section>

      {/* --- FOYER --- */}
      <section className="section">
        <h2>Foyer</h2>
        <div className="champ">
          <label>Conjoint(s) <span className="aide">Séparez par une virgule</span></label>
          <input type="text" value={f.conjoints} onChange={(e) => set('conjoints', e.target.value)} />
        </div>
        <div className="champ">
          <label>Enfants <span className="aide">Les prénoms, séparés par une virgule. Ils serviront à recoller l’arbre.</span></label>
          <textarea value={f.enfants} onChange={(e) => set('enfants', e.target.value)} />
        </div>
      </section>

      {/* --- CONTACT --- */}
      <section className="section">
        <h2>Pour vous joindre</h2>
        <div className="champ">
          <label>Téléphone / WhatsApp</label>
          <input type="tel" inputMode="tel" value={f.telephone} onChange={(e) => set('telephone', e.target.value)} />
        </div>
        <div className="champ">
          <label>Ville de résidence</label>
          <input type="text" value={f.ville} onChange={(e) => set('ville', e.target.value)} />
        </div>
        <div className="champ">
          <label>Quartier <span className="aide">Utile pour retrouver les familles sur place</span></label>
          <input type="text" value={f.quartier} onChange={(e) => set('quartier', e.target.value)} />
        </div>
        <div className="champ">
          <label>Pays</label>
          <input type="text" value={f.pays} onChange={(e) => set('pays', e.target.value)} />
        </div>
        <div className="champ">
          <label>Profession</label>
          <input type="text" value={f.profession} onChange={(e) => set('profession', e.target.value)} />
        </div>
      </section>

      {/* --- MÉMOIRE --- */}
      <section className="section">
        <h2>Mémoire de la famille</h2>
        <div className="champ">
          <label>
            Un souvenir, une histoire, un métier, un surnom expliqué
            <span className="aide">C’est cette partie qui fera le récit de la famille. Écrivez comme vous parlez.</span>
          </label>
          <textarea value={f.anecdote} onChange={(e) => set('anecdote', e.target.value)} />
        </div>
      </section>

      <div className="barre">
        <div className="dedans">
          <button className="principal" onClick={enregistrer} disabled={envoi || envoiPhoto}>
            {envoi ? 'Envoi…' : 'Enregistrer ma fiche'}
          </button>
        </div>
      </div>
    </main>
  );
}
