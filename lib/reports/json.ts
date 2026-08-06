import { getFamilyStatistics, type StatistiquesFamille } from './statistics';
import { aplatirFiche, getFichesCompletes, type FicheAplati } from './formatter';

export type RapportJson = {
  genere_le: string;
  statistiques: Omit<StatistiquesFamille, 'membres'>;
  fiches: FicheAplati[];
};

/** Rapport complet : statistiques agrégées + fiches à plat, en-têtes en
 *  français. Sert de base à l'export JSON et, plus tard, à Excel/Word/PDF. */
export async function buildJsonReport(): Promise<RapportJson | null> {
  const [stats, { fiches, nomBranche }] = await Promise.all([
    getFamilyStatistics(),
    getFichesCompletes(),
  ]);
  if (!stats) return null;

  const { membres: _membres, ...statistiques } = stats;

  return {
    genere_le: new Date().toISOString(),
    statistiques,
    fiches: fiches.map((f) => aplatirFiche(f, nomBranche, fiches)),
  };
}
