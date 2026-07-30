/**
 * Limite de débit en mémoire, par IP, pour /api/register.
 *
 * Volontairement généreuse : beaucoup d'opérateurs camerounais mettent de
 * nombreux clients derrière la même IP publique (NAT). Une limite serrée
 * bloquerait des gens légitimes du même réseau pendant l'assemblée — bien
 * pire qu'un cousin facétieux qui envoie quelques fiches en trop. Ajuste
 * les deux constantes ci-dessous si besoin, rien d'autre à toucher.
 *
 * Limite connue : ce compteur vit en mémoire du process. Sur Vercel, une
 * instance serverless qui redémarre (déploiement, cold start, bascule de
 * région) réinitialise le compteur. Suffisant pour dissuader un abus grossier
 * pendant une soirée ; pas une protection anti-spam industrielle.
 */

const MAX_PAR_FENETRE = 20;
const FENETRE_MS = 10 * 60 * 1000; // 10 minutes

const compteurs = new Map<string, { debut: number; nombre: number }>();

export function ipDepuisRequete(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "inconnue";
}

/** Vrai si cette IP peut encore envoyer une fiche dans la fenêtre en cours. */
export function debitAutorise(ip: string): boolean {
  const maintenant = Date.now();
  const entree = compteurs.get(ip);

  if (!entree || maintenant - entree.debut > FENETRE_MS) {
    compteurs.set(ip, { debut: maintenant, nombre: 1 });
    return true;
  }

  if (entree.nombre >= MAX_PAR_FENETRE) return false;

  entree.nombre += 1;
  return true;
}
