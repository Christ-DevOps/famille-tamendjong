'use client';

import { ChevronRight } from 'lucide-react';
import { libelleGeneration } from '@/lib/lineage';

type Props = {
  fiche: Record<string, unknown>;
  branche: string;
  pere: string;
  mere: string;
  onEdit: () => void;
};

export default function FicheCard({ fiche, branche, pere, mere, onEdit }: Props) {
  const nom = String(fiche.nom ?? '');
  const prenoms = String(fiche.prenoms ?? '');
  const surnom = fiche.surnom ? String(fiche.surnom) : '';
  const photo = fiche.photo_url ? String(fiche.photo_url) : '';
  const vivant = fiche.vivant !== false;
  const telephone = fiche.telephone ? String(fiche.telephone) : '';
  const ville = fiche.ville ? String(fiche.ville) : '';
  const created = fiche.created_at
    ? new Date(String(fiche.created_at)).toLocaleDateString('fr-FR')
    : '—';
  const statut = vivant ? 'Enregistré(e)' : 'Décédé(e)';
  const lien = libelleGeneration(
    typeof fiche.generation === 'number' ? fiche.generation : null,
    typeof fiche.sexe === 'string' ? fiche.sexe : null,
  );

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-slate-100"
          />
        ) : (
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500"
            aria-hidden
          >
            {nom?.[0] || 'T'}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-slate-900">
            {prenoms ? `${prenoms} ${nom}` : nom}
          </h3>
          {surnom && (
            <p className="truncate text-xs font-medium text-slate-500">« {surnom} »</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            vivant
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
              : 'bg-rose-50 text-rose-700 ring-1 ring-rose-100'
          }`}
        >
          {vivant ? '✓ ' : ''}{statut}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2.5 text-sm">
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <dt className="text-slate-500">Branche</dt>
          <dd className="max-w-[60%] text-right font-medium text-slate-800">{branche || '—'}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <dt className="text-slate-500">Lien</dt>
          <dd className="max-w-[60%] text-right font-medium text-[#102b50]">{lien}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <dt className="text-slate-500">Père</dt>
          <dd className="max-w-[60%] text-right font-medium text-slate-800">{pere}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <dt className="text-slate-500">Mère</dt>
          <dd className="max-w-[60%] text-right font-medium text-slate-800">{mere}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <dt className="text-slate-500">Résidence</dt>
          <dd className="max-w-[60%] text-right font-medium text-slate-800">{ville || '—'}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
          <dt className="text-slate-500">Téléphone</dt>
          <dd className="max-w-[60%] text-right font-mono text-xs font-medium text-slate-800">
            {telephone || '—'}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-500">Date</dt>
          <dd className="font-medium text-slate-800">{created}</dd>
        </div>
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[#102b50] px-4 text-sm font-bold text-white transition hover:bg-[#0a1d38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e4b94f]"
        >
          Éditer
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
