import { redirect } from 'next/navigation';

/** Ancienne route stub — redirige vers le Centre d'actualités. */
export default function BlogRedirect() {
  redirect('/actualites');
}
