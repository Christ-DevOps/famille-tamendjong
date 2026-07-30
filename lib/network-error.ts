/** Messages d'erreur réseau / fetch, en français, prêts pour le toast. */

export function isOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export function getErrorMessage(error: unknown, fallback?: string): string {
  if (isOffline()) {
    return 'Pas de connexion Internet. Vérifiez votre réseau et réessayez.';
  }

  if (error instanceof TypeError) {
    const msg = error.message.toLowerCase();
    if (
      msg.includes('fetch') ||
      msg.includes('network') ||
      msg.includes('failed') ||
      msg.includes('load failed')
    ) {
      return 'Impossible de joindre le serveur. Vérifiez votre connexion Internet.';
    }
  }

  if (error instanceof Error && error.message.trim()) {
    // Ne pas exposer les messages techniques bruts trop longs
    if (error.message.length < 160 && !/^\s*Error/i.test(error.message)) {
      return error.message;
    }
  }

  if (typeof error === 'string' && error.trim()) return error.trim();

  return fallback ?? 'Une erreur est survenue. Réessayez dans un instant.';
}

/** Analyse une Response HTTP avant / après json(). */
export async function messageFromResponse(res: Response, fallback?: string) {
  if (isOffline()) {
    return 'Pas de connexion Internet. Vérifiez votre réseau et réessayez.';
  }
  try {
    const data = (await res.clone().json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    /* corps non JSON */
  }
  if (res.status >= 500) {
    return 'Le serveur est temporairement indisponible. Réessayez dans un instant.';
  }
  if (res.status === 408 || res.status === 504) {
    return 'La requête a pris trop de temps. Vérifiez votre connexion et réessayez.';
  }
  return fallback ?? `Erreur ${res.status}. Réessayez.`;
}
