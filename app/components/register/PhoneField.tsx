'use client';

import { INDICATIFS } from '@/lib/register-options';
import { Field, inputClass } from './form-ui';

type Props = {
  label: string;
  hint?: string;
  indicatif: string;
  numero: string;
  onIndicatif: (v: string) => void;
  onNumero: (v: string) => void;
};

export default function PhoneField({
  label,
  hint,
  indicatif,
  numero,
  onIndicatif,
  onNumero,
}: Props) {
  return (
    <Field label={label} hint={hint ?? 'Indicatif modifiable pour la diaspora'}>
      <div className="grid grid-cols-[minmax(5.5rem,7.5rem)_minmax(0,1fr)] gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
        <select
          className={`${inputClass()} min-w-0 px-2 sm:px-3`}
          value={indicatif}
          onChange={(e) => onIndicatif(e.target.value)}
          aria-label="Indicatif pays"
        >
          {INDICATIFS.map((i) => (
            <option key={i.code} value={i.code}>
              {i.code}
            </option>
          ))}
        </select>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          className={`${inputClass()} min-w-0`}
          placeholder="6 XX XX XX XX"
          value={numero}
          onChange={(e) => onNumero(e.target.value.replace(/[^\d\s]/g, ''))}
        />
      </div>
    </Field>
  );
}
