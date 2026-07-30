import { z } from "zod";

export const registerSchema = z
  .object({
    est_soi_meme: z.boolean(),
    rempli_par: z.string().optional(),
    rempli_par_indicatif: z.string().optional(),
    rempli_par_tel: z.string().optional(),
    nom: z.string().trim().min(1, "Le nom de famille est obligatoire"),
    prenoms: z.string().optional(),
    surnom: z.string().optional(),
    sexe: z.enum(["", "Homme", "Femme"]),
    photo_url: z.string().optional().nullable(),
    /** Date ISO YYYY-MM-DD — l'année est dérivée côté API */
    date_naissance: z.string().optional(),
    lieu_naissance: z.string().optional(),
    vivant: z.boolean(),
    date_deces: z.string().optional(),
    pere_id: z.string().optional(),
    pere_nom: z.string().optional(),
    mere_id: z.string().optional(),
    mere_nom: z.string().optional(),
    branch_id: z.string().optional(),
    rang_fratrie: z.string().optional(),
    conjoints: z.string().optional(),
    enfants: z.string().optional(),
    indicatif: z.string().optional(),
    telephone: z.string().optional(),
    ville: z.string().optional(),
    quartier: z.string().optional(),
    pays: z.string().optional(),
    profession: z.string().optional(),
    anecdote: z.string().optional(),
    consentement: z.boolean().optional(),
    /** Piège à robots : champ masqué qu'aucun humain ne remplit. Déclaré ici
     *  pour que react-hook-form le soumette avec le reste du formulaire —
     *  la vérification a lieu côté serveur, dans /api/register. */
    site_web: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.sexe !== "Homme" && data.sexe !== "Femme") {
      ctx.addIssue({
        code: "custom",
        path: ["sexe"],
        message:
          "Précisez le sexe — sans lui, la fiche apparaît à la fois comme père et mère possible pour les prochains enregistrements.",
      });
    }
    const hasParent =
      !!data.pere_id?.trim() ||
      !!data.mere_id?.trim() ||
      !!data.pere_nom?.trim() ||
      !!data.mere_nom?.trim();
    if (!hasParent) {
      ctx.addIssue({
        code: "custom",
        path: ["pere_id"],
        message:
          "Indiquez au moins un parent — c’est ce qui relie la fiche à l’arbre.",
      });
    }
  });

export type RegisterFormInput = z.infer<typeof registerSchema>;
