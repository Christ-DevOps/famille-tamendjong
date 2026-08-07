export type SuccessionStatut = 'actuel' | 'historique' | 'designe';

export type SuccessionEntry = {
  id: string;
  created_at?: string;
  person_id: string | null;
  branch_id: string | null;
  union_id: string | null;
  titre: string;
  nom_affiche: string | null;
  photo_url: string | null;
  biographie: string | null;
  resume: string | null;
  date_nomination: string | null;
  ordre: number;
  statut: SuccessionStatut;
  actif: boolean;
  // jointures optionnelles
  branche_label?: string | null;
  person_nom?: string | null;
};

export const labelStatutSuccession = (s: SuccessionStatut) =>
  ({ actuel: 'Successeur actuel', historique: 'Historique', designe: 'Désigné' })[s] ?? s;
