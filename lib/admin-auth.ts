import type { NextRequest } from 'next/server';

/** Nom du cookie de session admin. Une seule définition : il était copié
 *  dans le middleware, la route de login et celle de logout. */
export const ADMIN_COOKIE = 'tamendjong_admin_session';

/** 8 h : l'assemblée entière, plus la soirée de corrections qui suit.
 *  Assez long pour ne jamais redemander le mot de passe sur un réseau
 *  instable, assez court pour qu'un téléphone égaré finisse par fermer. */
export const DUREE_SESSION_S = 60 * 60 * 8;

const encodeur = new TextEncoder();

/**
 * Le secret de signature est ADMIN_PASSWORD lui-même : pas de variable
 * d'environnement supplémentaire à poser sur Vercel. Effet de bord voulu —
 * changer le mot de passe invalide toutes les sessions ouvertes.
 */
async function cleHmac(): Promise<CryptoKey | null> {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  return crypto.subtle.importKey(
    'raw',
    encodeur.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

const enHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((o) => o.toString(16).padStart(2, '0'))
    .join('');

async function signature(expiration: string): Promise<string | null> {
  const cle = await cleHmac();
  if (!cle) return null;
  return enHex(await crypto.subtle.sign('HMAC', cle, encodeur.encode(expiration)));
}

/** Comparaison sans court-circuit : le temps de réponse ne doit pas révéler
 *  combien de caractères de la signature sont déjà corrects. */
function egalConstant(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Valeur du cookie : `expiration.signature`. Renvoie null si ADMIN_PASSWORD
 *  n'est pas configuré — auquel cas personne ne doit pouvoir se connecter. */
export async function creerSession(): Promise<string | null> {
  const expiration = String(Date.now() + DUREE_SESSION_S * 1000);
  const sig = await signature(expiration);
  return sig ? `${expiration}.${sig}` : null;
}

/**
 * Vrai si la requête porte une session admin valide et non expirée.
 *
 * Le middleware filtre déjà /api/admin/*, mais les routes revérifient :
 * une seule barrière qui dépend d'un `matcher` est trop fragile pour ce
 * qu'elle protège (téléphones, anecdotes, suppression de fiches).
 */
export async function estAdmin(req: NextRequest): Promise<boolean> {
  const valeur = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!valeur) return false;

  const [expiration, sig] = valeur.split('.');
  if (!expiration || !sig) return false;

  const echeance = Number(expiration);
  if (!Number.isFinite(echeance) || echeance < Date.now()) return false;

  const attendue = await signature(expiration);
  return attendue !== null && egalConstant(sig, attendue);
}
