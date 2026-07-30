"use client";

import { useMemo } from "react";
import type { UseFormRegister, UseFormSetValue } from "react-hook-form";
import { Button } from "@/app/components/ui/button";
import { TEXTE_CONSENTEMENT } from "@/lib/copy";
import { trouverHomonyme, type Personne } from "@/lib/lineage";
import type { RegisterFormInput } from "@/lib/register-schema";
import { Field, Seg, inputClass } from "./form-ui";
import PhoneField from "./PhoneField";
import PhotoDropzone from "./PhotoDropzone";

type Props = {
  register: UseFormRegister<RegisterFormInput>;
  setValue: UseFormSetValue<RegisterFormInput>;
  values: RegisterFormInput;
  errors: { nom?: { message?: string }; sexe?: { message?: string } };
  gens: Personne[];
  apercu: string;
  envoiPhoto: boolean;
  onApercu: (url: string) => void;
  onPhotoUrl: (url: string) => void;
  onErreur: (msg: string) => void;
  onBusy: (busy: boolean) => void;
  onNext: () => void;
};

export default function StepIdentite({
  register,
  setValue,
  values,
  errors,
  gens,
  apercu,
  envoiPhoto,
  onApercu,
  onPhotoUrl,
  onErreur,
  onBusy,
  onNext,
}: Props) {
  // Avertissement doux, jamais bloquant : les noms se répètent légitimement
  // dans une grande famille. Sert surtout le cas où la personne inscrite est
  // déjà connue (par elle-même ou par un proche) sous le même nom exact.
  const homonyme = useMemo(
    () => trouverHomonyme(values.nom ?? "", values.prenoms ?? "", gens),
    [values.nom, values.prenoms, gens],
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-semibold text-indigo">
          Cette fiche concerne
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Seg
            active={!!values.est_soi_meme}
            onClick={() =>
              setValue("est_soi_meme", true, { shouldDirty: true })
            }
          >
            Moi-même
          </Seg>
          <Seg
            active={!values.est_soi_meme}
            onClick={() =>
              setValue("est_soi_meme", false, { shouldDirty: true })
            }
          >
            Quelqu&apos;un d&apos;autre
          </Seg>
        </div>
      </div>

      {!values.est_soi_meme && (
        <div className="space-y-4 rounded-2xl bg-cotton p-4">
          <Field label="Votre nom (celui qui remplit)">
            <input className={inputClass()} {...register("rempli_par")} />
          </Field>
          <PhoneField
            label="Votre téléphone"
            indicatif={values.rempli_par_indicatif || "+237"}
            numero={values.rempli_par_tel || ""}
            onIndicatif={(v) =>
              setValue("rempli_par_indicatif", v, { shouldDirty: true })
            }
            onNumero={(v) =>
              setValue("rempli_par_tel", v, { shouldDirty: true })
            }
          />
        </div>
      )}

      <Field label="Nom de famille" required error={errors.nom?.message}>
        <input
          className={inputClass(!!errors.nom)}
          autoComplete="family-name"
          {...register("nom")}
        />
      </Field>
      <Field label="Prénoms">
        <input
          className={inputClass()}
          autoComplete="given-name"
          {...register("prenoms")}
        />
      </Field>
      <Field label="Surnom" hint="Le nom que la famille emploie vraiment">
        <input className={inputClass()} {...register("surnom")} />
      </Field>

      {homonyme && (
        <div className="rounded-2xl border border-gold-hover/40 bg-gold-soft/40 px-4 py-3 text-sm text-indigo">
          Une personne nommée <strong>{homonyme.nom} {homonyme.prenoms}</strong> est déjà
          inscrite
          {homonyme.annee_naissance ? ` (née en ${homonyme.annee_naissance})` : ""}.
          Si c&apos;est la même personne, mieux vaut ne pas créer une deuxième fiche —
          un aîné pourra la compléter. Sinon, continuez normalement.
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold text-indigo">
          Sexe<span className="text-gold-hover"> *</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Seg
            active={values.sexe === "Homme"}
            onClick={() =>
              setValue("sexe", "Homme", { shouldDirty: true, shouldValidate: true })
            }
          >
            Homme
          </Seg>
          <Seg
            active={values.sexe === "Femme"}
            onClick={() =>
              setValue("sexe", "Femme", { shouldDirty: true, shouldValidate: true })
            }
          >
            Femme
          </Seg>
        </div>
        {errors.sexe?.message && (
          <p className="mt-1.5 text-sm text-gold-hover">{errors.sexe.message}</p>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-indigo">
          Cette personne est
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Seg
            active={values.vivant !== false}
            onClick={() => setValue("vivant", true, { shouldDirty: true })}
          >
            En vie
          </Seg>
          <Seg
            active={values.vivant === false}
            onClick={() => setValue("vivant", false, { shouldDirty: true })}
          >
            Décédée
          </Seg>
        </div>
      </div>

      <Field
        label="Date de naissance"
        hint="Choisissez la date dans le calendrier"
      >
        <input
          type="date"
          className={inputClass()}
          max={new Date().toISOString().slice(0, 10)}
          min="1850-01-01"
          {...register("date_naissance")}
        />
      </Field>

      {values.vivant === false && (
        <Field label="Date du décès">
          <input
            type="date"
            className={inputClass()}
            max={new Date().toISOString().slice(0, 10)}
            min="1850-01-01"
            {...register("date_deces")}
          />
        </Field>
      )}

      <Field label="Village ou ville de naissance">
        <input className={inputClass()} {...register("lieu_naissance")} />
      </Field>

      <PhotoDropzone
        apercu={apercu}
        envoiPhoto={envoiPhoto}
        onApercu={onApercu}
        onUrl={onPhotoUrl}
        onErreur={onErreur}
        onBusy={onBusy}
      />

      <div className="rounded-2xl border border-border bg-cotton p-4 text-sm text-muted">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-border"
            checked={!!values.consentement}
            onChange={(e) =>
              setValue("consentement", e.target.checked, { shouldDirty: true })
            }
          />
          <span>{TEXTE_CONSENTEMENT}</span>
        </label>
      </div>

      <Button
        type="button"
        className="w-full"
        size="lg"
        disabled={envoiPhoto}
        onClick={onNext}
      >
        Suivant →
      </Button>
    </div>
  );
}
