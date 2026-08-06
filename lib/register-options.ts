export const INDICATIFS = [
  { code: '+237', label: 'Cameroun (+237)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+1', label: 'USA / Canada (+1)' },
  { code: '+225', label: "Côte d'Ivoire (+225)" },
  { code: '+27', label: 'Afrique du Sud (+27)' },
  { code: '+39', label: 'Italie (+39)' },
  { code: '+7', label: 'Russie (+7)' },
  { code: '+241', label: 'Gabon (+241)' },
  { code: '+49', label: 'Allemagne (+49)' },
  { code: '+44', label: 'Royaume-Uni (+44)' },
  { code: '+32', label: 'Belgique (+32)' },
  { code: '+41', label: 'Suisse (+41)' },
] as const;

export const VILLES_CM = [
  'Douala',
  'Yaoundé',
  'Bafoussam',
  'Ebolowa',
  'Bamenda',
  'Buea',
  'Garoua',
  'Maroua',
  'Bertoua',
  'Bafia',
  'Ngaoundéré',
] as const;

export const PAYS = [
  'Cameroun',
  "Côte d'Ivoire",
  'France',
  'USA',
  'Afrique du Sud',
  'Italie',
  'Russie',
  'Gabon',
] as const;

export const AUTRE = '__autre__';

export function composerTelephone(indicatif: string | undefined, local: string | undefined) {
  const digits = (local ?? '').replace(/[^\d]/g, '');
  if (!digits) return null;
  const prefix = (indicatif ?? '+237').trim() || '+237';
  return `${prefix}${digits}`;
}

export function anneeDepuisDate(iso: string | undefined | null) {
  if (!iso) return null;
  const y = parseInt(iso.slice(0, 4), 10);
  return Number.isFinite(y) ? y : null;
}

/** Pour un <input type="date"> : une année seule devient le 1er janvier. */
export function dateDepuisAnnee(annee: number | string | null | undefined): string {
  if (annee === null || annee === undefined || annee === '') return '';
  const y = typeof annee === 'number' ? annee : parseInt(String(annee), 10);
  if (!Number.isFinite(y) || y < 1850 || y > 2100) return '';
  return `${y}-01-01`;
}
