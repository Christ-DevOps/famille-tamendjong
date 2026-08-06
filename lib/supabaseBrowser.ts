import { createClient } from '@supabase/supabase-js';

// Navigateur : clé anon, utilisée UNIQUEMENT pour téléverser une photo.
// Aucune lecture de la base ne passe par ici (RLS bloque tout).
export const browserClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
