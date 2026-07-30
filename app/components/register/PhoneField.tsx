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
      <div className="flex gap-2">
        <select
          className={`${inputClass()} w-[9.5rem] shrink-0 px-2`}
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
          className={inputClass()}
          placeholder="6 XX XX XX XX"
          value={numero}
          onChange={(e) => onNumero(e.target.value.replace(/[^\d\s]/g, ''))}
        />
      </div>
    </Field>
  );
}
