'use client';

import { useEffect, useState } from 'react';
import { AUTRE } from '@/lib/register-options';
import { Field, inputClass } from './form-ui';

type Props = {
  label: string;
  hint?: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  autrePlaceholder?: string;
};

/** Liste déroulante + option « Autre » pour saisie libre. */
export default function SelectOrOther({
  label,
  hint,
  options,
  value,
  onChange,
  autrePlaceholder = 'Précisez…',
}: Props) {
  const inList = options.includes(value as (typeof options)[number]);
  const [mode, setMode] = useState<'list' | 'autre'>(value && !inList ? 'autre' : 'list');

  useEffect(() => {
    if (value && !options.includes(value as (typeof options)[number])) {
      setMode('autre');
    }
  }, [value, options]);

  const selectValue = mode === 'autre' ? AUTRE : value;

  return (
    <Field label={label} hint={hint}>
      <select
        className={inputClass()}
        value={selectValue}
        onChange={(e) => {
          if (e.target.value === AUTRE) {
            setMode('autre');
            if (inList || !value) onChange('');
          } else {
            setMode('list');
            onChange(e.target.value);
          }
        }}
      >
        <option value="">— Choisir —</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        <option value={AUTRE}>Autre (saisir)</option>
      </select>
      {mode === 'autre' && (
        <input
          className={`${inputClass()} mt-2`}
          placeholder={autrePlaceholder}
          value={inList ? '' : value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}
