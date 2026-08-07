import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Serveur uniquement : clé service_role. Ne jamais importer dans un composant client.
// Client créé à la première utilisation (pas à l'import) pour que `next build`
// sur Vercel ne plante pas si les variables ne sont pas encore injectées
// pendant la phase de collecte des routes.

let _admin: SupabaseClient | null = null;

function creerAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      'Variables Supabase manquantes : définissez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (Vercel → Settings → Environment Variables).',
    );
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

export const admin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    if (!_admin) _admin = creerAdmin();
    const value = Reflect.get(_admin, prop, receiver);
    return typeof value === 'function' ? value.bind(_admin) : value;
  },
});
