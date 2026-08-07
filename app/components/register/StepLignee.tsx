'use client';

import type { UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { estFemme, estHomme, nomComplet, type Personne } from '@/lib/lineage';
import type { RegisterFormInput } from '@/lib/register-schema';
import { cn } from '@/lib/utils';
import { PAYS, VILLES_CM } from '@/lib/register-options';
import { Field, inputClass } from './form-ui';
import PhoneField from './PhoneField';
import SelectOrOther from './SelectOrOther';

export type Branche = { id: string; label: string; ordre?: number };

type Props = {
  register: UseFormRegister<RegisterFormInput>;
  setValue: UseFormSetValue<RegisterFormInput>;
  values: RegisterFormInput;
  errors: { pere_id?: { message?: string } };
  parGeneration: [string, Personne[]][];
  branches: Branche[];
  isSubmitting: boolean;
  envoiPhoto: boolean;
  onBack: () => void;
};

export default function StepLignee({
  register,
  setValue,
  values,
  errors,
  parGeneration,
  branches,
  isSubmitting,
  envoiPhoto,
  onBack,
}: Props) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-indigo-soft/50 px-4 py-3 text-sm text-indigo">
        Ne cherchez pas à dire « petit-fils » ou « arrière-petit-fils ». Nommez le père et la mère :
        la place dans l&apos;arbre se calcule toute seule.
      </div>

      <Field label="Père" error={errors.pere_id?.message}>
        <select
          className={inputClass(!!errors.pere_id)}
          {...register('pere_id', {
            onChange: (e) => {
              if (e.target.value) setValue('pere_nom', '');
            },
          })}
        >
          <option value="">— Choisir dans la famille —</option>
          {parGeneration.map(([groupe, liste]) => (
            <optgroup key={groupe} label={groupe}>
              {liste
                .filter((p) => !estFemme(p.sexe))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {nomComplet(p)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {!values.pere_id && (
          <input
            className={cn(inputClass(), 'mt-2')}
            placeholder="Ou écrivez son nom s’il n’est pas dans la liste"
            {...register('pere_nom')}
          />
        )}
      </Field>

      <Field label="Mère">
        <select
          className={inputClass()}
          {...register('mere_id', {
            onChange: (e) => {
              if (e.target.value) setValue('mere_nom', '');
            },
          })}
        >
          <option value="">— Choisir dans la famille —</option>
          {parGeneration.map(([groupe, liste]) => (
            <optgroup key={groupe} label={groupe}>
              {liste
                .filter((p) => !estHomme(p.sexe))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {nomComplet(p)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {!values.mere_id && (
          <input
            className={cn(inputClass(), 'mt-2')}
            placeholder="Ou écrivez son nom si elle n’est pas dans la liste"
            {...register('mere_nom')}
          />
        )}
      </Field>

      <Field label="Lignée">
        <select className={inputClass()} {...register('branch_id')}>
          <option value="">— Je ne sais pas —</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Rang dans la fratrie" hint="1 pour l’aîné, 2 pour le suivant…">
        <input type="number" inputMode="numeric" min={1} max={30} className={inputClass()} {...register('rang_fratrie')} />
      </Field>

      <Field label="Conjoint(s)" hint="Séparez par une virgule">
        <input className={inputClass()} {...register('conjoints')} />
      </Field>
      <Field label="Enfants" hint="Prénoms séparés par une virgule — utile pour recoller l’arbre">
        <textarea className={cn(inputClass(), 'min-h-20 py-3')} {...register('enfants')} />
      </Field>

      <PhoneField
        label="Téléphone / WhatsApp"
        indicatif={values.indicatif || '+237'}
        numero={values.telephone || ''}
        onIndicatif={(v) => setValue('indicatif', v, { shouldDirty: true })}
        onNumero={(v) => setValue('telephone', v, { shouldDirty: true })}
      />

      <SelectOrOther
        label="Ville de résidence"
        options={VILLES_CM}
        value={values.ville || ''}
        onChange={(v) => setValue('ville', v, { shouldDirty: true })}
        autrePlaceholder="Ex. Bamena, Paris, Montréal…"
      />

      <Field label="Quartier" hint="Utile pour retrouver les familles sur place">
        <input className={inputClass()} {...register('quartier')} />
      </Field>

      <SelectOrOther
        label="Pays"
        options={PAYS}
        value={values.pays || ''}
        onChange={(v) => setValue('pays', v, { shouldDirty: true })}
        autrePlaceholder="Précisez le pays"
      />
      <Field label="Profession">
        <input className={inputClass()} {...register('profession')} />
      </Field>
      <Field label="Un souvenir ou une anecdote" hint="Écrivez comme vous parlez">
        <textarea className={cn(inputClass(), 'min-h-24 py-3')} {...register('anecdote')} />
      </Field>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="ghost" className="w-full sm:flex-1" disabled={isSubmitting} onClick={onBack}>
          ← Précédent
        </Button>
        <Button type="submit" className="w-full sm:flex-[1.4]" size="lg" disabled={isSubmitting || envoiPhoto}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Envoi…
            </>
          ) : (
            'Terminer & Enregistrer'
          )}
        </Button>
      </div>
    </div>
  );
}
