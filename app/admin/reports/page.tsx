'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { RapportJson } from '@/lib/reports/json';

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
      <main className="enveloppe" style={{ paddingTop: 70, paddingBottom: 40 }}>
        {erreur ? <div className="erreur">{erreur}</div> : <p>Chargement…</p>}
      </main>
    );
  }

  if (!rapport) {
    return (
      <main className="enveloppe" style={{ paddingTop: 70, paddingBottom: 40 }}>
        <div className="erreur">{erreur || 'Rapport indisponible.'}</div>
      </main>
    );
  }

  const { statistiques: s } = rapport;

  return (
    <main>
      <div className="admin-barre">
        <Link href="/admin" className="mini" style={{ textDecoration: 'none' }}>
          ← Fiches
        </Link>
        <h1>Rapports</h1>
        <span className="compteur">{s.totalMembres} fiches</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="/api/reports/pdf" download className="button-link">
            <button>PDF</button>
          </a>
          <a href="/api/reports/excel" download className="button-link">
            <button>Excel</button>
          </a>
          <a href="/api/reports/word" download className="button-link">
            <button>Word</button>
          </a>
          <button onClick={telechargerJson}>JSON</button>
        </div>
      </div>

      <div className="admin-corps">
        <p style={{ fontSize: 13, color: 'var(--ndop-500)', marginBottom: 16 }}>
          Généré le {new Date(rapport.genere_le).toLocaleString('fr-FR')}. Téléchargez vos rapports officiels au format PDF, Excel, Word ou JSON.
        </p>

        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', marginBottom: 24 }}>
          <div className="carte">
            <div className="carte-entete"><strong>{s.totalMembres}</strong></div>
            <div style={{ fontSize: 13, color: 'var(--ndop-500)' }}>Fiches enregistrées</div>
          </div>
          <div className="carte">
            <div className="carte-entete"><strong>{s.totalPhotos}</strong></div>
            <div style={{ fontSize: 13, color: 'var(--ndop-500)' }}>Avec une photo</div>
          </div>
          <div className="carte">
            <div className="carte-entete"><strong>{s.branches.length}</strong></div>
            <div style={{ fontSize: 13, color: 'var(--ndop-500)' }}>Lignées représentées</div>
          </div>
          <div className="carte">
            <div className="carte-entete"><strong>{s.parAlliance}</strong></div>
            <div style={{ fontSize: 13, color: 'var(--ndop-500)' }}>Entrées par alliance</div>
          </div>
        </div>

        <section className="section">
          <h2>Par lignée</h2>
          {s.branches.map((b) => (
            <div key={b.id} className="carte" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{b.label}</span>
              <span className="puce">{b.nombre}</span>
            </div>
          ))}
        </section>

        <section className="section">
          <h2>Par génération</h2>
          {s.generations.map((g) => (
            <div key={g.label} className="carte" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{g.label}</span>
              <span className="puce">{g.nombre}</span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
