export const NEWS_CATEGORIES = [
  { id: 'actualites', label: 'Actualités' },
  { id: 'reunions', label: 'Réunions' },
  { id: 'naissances', label: 'Naissances' },
  { id: 'mariages', label: 'Mariages' },
  { id: 'deces', label: 'Décès' },
  { id: 'distinctions', label: 'Distinctions' },
  { id: 'projets', label: 'Projets familiaux' },
  { id: 'histoire', label: 'Histoire' },
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]['id'];
export type NewsStatut = 'brouillon' | 'publie' | 'archive';

export type NewsArticle = {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  cover_url: string | null;
  gallery: string[] | null;
  category: NewsCategory;
  author_name: string | null;
  published_at: string | null;
  lieu: string | null;
  statut: NewsStatut;
};

export function labelCategorie(id: string): string {
  return NEWS_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

/** Slug URL-safe, sans accents. */
export function slugifier(titre: string): string {
  return titre
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'article';
}

export function formatDateFr(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
