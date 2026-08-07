import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Navigateur : clé anon, utilisée UNIQUEMENT pour téléverser une photo.
// Aucune lecture de la base ne passe par ici (RLS bloque tout).
// Création différée : évite un crash au build si les NEXT_PUBLIC_*
// ne sont pas encore disponibles.

let _browser: SupabaseClient | null = null;

function creerBrowser(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      'Variables Supabase manquantes côté navigateur : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }
  return createClient(url, key);
}

export const browserClient: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    if (!_browser) _browser = creerBrowser();
    const value = Reflect.get(_browser, prop, receiver);
    return typeof value === 'function' ? value.bind(_browser) : value;
  },
});
