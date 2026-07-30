import type { RegisterFormInput } from "@/lib/register-schema";

export const CLE_DEJA = "tamendjong.inscrit";
export const CLE_BROUILLON = "tamendjong.brouillon";

export const REGISTER_DEFAULTS: RegisterFormInput = {
  est_soi_meme: true,
  rempli_par: "",
  rempli_par_indicatif: "+237",
  rempli_par_tel: "",
  nom: "",
  prenoms: "",
  surnom: "",
  sexe: "",
  photo_url: "",
  date_naissance: "",
  lieu_naissance: "",
  vivant: true,
  date_deces: "",
  pere_id: "",
  pere_nom: "",
  mere_id: "",
  mere_nom: "",
  branch_id: "",
  rang_fratrie: "",
  conjoints: "",
  enfants: "",
  indicatif: "+237",
  telephone: "",
  ville: "",
  quartier: "",
  pays: "Cameroun",
  profession: "",
  anecdote: "",
  consentement: false,
  site_web: "",
};

/** Réduit la photo à ~900px / JPEG pour le mobile. */
export async function compresserPhoto(fichier: File): Promise<Blob> {
  // Sans imageOrientation, les métadonnées EXIF sont ignorées : une photo
  // prise en portrait sur beaucoup d'Android arrive couchée.
  const bitmap = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  const max = 900;
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * ratio);
  c.height = Math.round(bitmap.height * ratio);
  c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b!), "image/jpeg", 0.72));
}
