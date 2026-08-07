"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import Logo from "@/app/components/Logo";
import GenerationRibbon from "@/app/components/register/GenerationRibbon";
import ProgressBar from "@/app/components/register/ProgressBar";
import StepIdentite from "@/app/components/register/StepIdentite";
import StepLignee, { type Branche } from "@/app/components/register/StepLignee";
import SuccessModal from "@/app/components/register/SuccessModal";
import { useToast } from "@/app/components/ui/toast";
import { messageFromResponse } from "@/lib/network-error";
import { libelleGeneration, type Personne } from "@/lib/lineage";
import {
  CLE_BROUILLON,
  CLE_DEJA,
  REGISTER_DEFAULTS,
} from "@/lib/register-defaults";
import { registerSchema, type RegisterFormInput } from "@/lib/register-schema";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const [etape, setEtape] = useState<1 | 2>(1);
  const [gens, setGens] = useState<Personne[]>([]);
  const [branches, setBranches] = useState<Branche[]>([]);
  const [apercu, setApercu] = useState("");
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const [succes, setSucces] = useState<{
    libelle: string;
    prenom: string;
    nom: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: REGISTER_DEFAULTS,
    mode: "onTouched",
  });

  const values = watch();

  useEffect(() => {
    fetch("/api/people")
      .then(async (r) => {
        if (!r.ok)
          throw new Error(
            await messageFromResponse(r, "Liste de la famille indisponible."),
          );
        return r.json();
      })
      .then((d) => {
        setGens(d.people ?? []);
        setBranches(d.branches ?? []);
      })
      .catch((err) => {
        toast.fromError(
          err,
          "Liste de la famille indisponible. Vous pouvez saisir le nom du parent à la main.",
        );
      });

    const b = localStorage.getItem(CLE_BROUILLON);
    if (b) {
      try {
        reset({ ...getValues(), ...JSON.parse(b) });
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (values.nom || values.prenoms) {
      localStorage.setItem(CLE_BROUILLON, JSON.stringify(values));
    }
  }, [values]);

  const generation = useMemo(() => {
    const niveaux = gens
      .filter((p) => p.id === values.pere_id || p.id === values.mere_id)
      .map((p) => p.generation)
      .filter((g): g is number => g !== null && g !== undefined);
    return niveaux.length ? Math.min(...niveaux) + 1 : null;
  }, [gens, values.pere_id, values.mere_id]);

  const parGeneration = useMemo(() => {
    const groupes = new Map<string, Personne[]>();
    for (const p of gens) {
      const cle = libelleGeneration(p.generation, null).replace(/^./, (c) =>
        c.toUpperCase(),
      );
      if (!groupes.has(cle)) groupes.set(cle, []);
      groupes.get(cle)!.push(p);
    }
    return [...groupes.entries()];
  }, [gens]);

  async function allerEtape2() {
    const ok = await trigger(["nom", "prenoms", "sexe"]);
    if (!ok) return;
    if (!values.consentement) {
      toast.warning(
        "Vous devez accepter la politique de confidentialité avant de continuer.",
        "Consentement requis",
      );
      return;
    }
    setEtape(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function viderFormulaire() {
    reset(REGISTER_DEFAULTS);
    setApercu("");
    setEtape(1);
    localStorage.removeItem(CLE_BROUILLON);
    sessionStorage.removeItem(CLE_DEJA);
  }

  async function onSubmit(data: RegisterFormInput) {
    try {
      const r = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          sexe: data.sexe || null,
          pays: data.pays?.trim() || "Cameroun",
          consentement: data.consentement === true,
        }),
      });
      if (!r.ok) {
        throw new Error(await messageFromResponse(r, "Enregistrement refusé."));
      }
      const d = await r.json();

      const libelle =
        d.libelle ?? libelleGeneration(generation, data.sexe || null);
      setSucces({
        libelle,
        prenom: data.prenoms?.trim() || "",
        nom: data.nom.trim(),
      });

      viderFormulaire();
      toast.success("Votre fiche a bien été enregistrée.", "Merci");

      fetch("/api/people")
        .then((res) => res.json())
        .then((payload) => {
          setGens(payload.people ?? []);
          setBranches(payload.branches ?? []);
        })
        .catch(() => {});
    } catch (err) {
      toast.fromError(
        err,
        "L'envoi a échoué. Vos réponses sont gardées sur ce téléphone — réessayez dans un instant.",
      );
    }
  }

  async function partager() {
    const url = `${window.location.origin}/register`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Famille Tamendjong",
          text: "Rejoignez l’arbre familial Tamendjong.",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Lien copié dans le presse-papiers.");
      }
    } catch {
      /* annulé */
    }
  }

  return (
    <div className="min-h-dvh bg-cotton ndop-pattern">
      <Navbar />

      <main className="mx-auto w-full max-w-xl px-3 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-4 sm:py-12">
        <AnimatePresence mode="wait">
          {!succes && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full min-w-0 rounded-2xl border border-border bg-white p-4 shadow-[0_12px_40px_rgba(11,27,77,0.08)] sm:rounded-3xl sm:p-8"
            >
              <div className="mb-5 flex items-start gap-3">
                <Logo size={40} className="shrink-0 sm:hidden" />
                <Logo size={44} className="hidden shrink-0 sm:block" />
                <div className="min-w-0">
                  <h1 className="text-xl font-bold leading-tight text-indigo sm:text-2xl md:text-3xl">
                    {etape === 1 ? "Identité" : "Lignée familiale"}
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    Étape {etape} sur 2 · Bamena · Famille Tamendjong
                  </p>
                </div>
              </div>

              <GenerationRibbon
                generation={generation}
                prenom={values.prenoms}
                nom={values.nom}
                sexe={values.sexe}
              />
              <ProgressBar etape={etape} />

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="w-full min-w-0 space-y-0"
                onFocusCapture={(e) => {
                  const el = e.target as HTMLElement;
                  if (
                    el instanceof HTMLInputElement ||
                    el instanceof HTMLTextAreaElement ||
                    el instanceof HTMLSelectElement
                  ) {
                    window.setTimeout(() => {
                      el.scrollIntoView({ block: "center", behavior: "smooth" });
                    }, 180);
                  }
                }}
              >
                {/* Piège à robots : masqué à tout le monde, y compris les
                    lecteurs d'écran (aria-hidden + tabIndex=-1). Un robot qui
                    remplit aveuglément tous les champs le remplira ; un
                    humain ne le voit jamais. Vérifié dans /api/register. */}
                <div
                  aria-hidden="true"
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}
                >
                  <label htmlFor="site_web">Ne pas remplir ce champ</label>
                  <input
                    id="site_web"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    {...register("site_web")}
                  />
                </div>

                {etape === 1 ? (
                  <StepIdentite
                    register={register}
                    setValue={setValue}
                    values={values}
                    errors={errors}
                    gens={gens}
                    apercu={apercu}
                    envoiPhoto={envoiPhoto}
                    onApercu={setApercu}
                    onPhotoUrl={(url) =>
                      setValue("photo_url", url, { shouldDirty: true })
                    }
                    onErreur={(msg) => toast.error(msg)}
                    onBusy={setEnvoiPhoto}
                    onNext={() => void allerEtape2()}
                  />
                ) : (
                  <StepLignee
                    register={register}
                    setValue={setValue}
                    values={values}
                    errors={errors}
                    parGeneration={parGeneration}
                    branches={branches}
                    isSubmitting={isSubmitting}
                    envoiPhoto={envoiPhoto}
                    onBack={() => setEtape(1)}
                  />
                )}
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {succes && (
          <SuccessModal
            prenom={succes.prenom}
            nom={succes.nom}
            libelle={succes.libelle}
            onHome={() => {
              setSucces(null);
              router.push("/");
            }}
            onShare={() => void partager()}
            onContinue={() => {
              setSucces(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
