'use client';

import { Suspense, useId, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/app/components/ui/button';
import Logo from '@/app/components/Logo';
import { useToast } from '@/app/components/ui/toast';
import { messageFromResponse } from '@/lib/network-error';

const FAMILLE = 'Famille Tamendjong';

/**
 * N'accepte qu'un chemin interne. Sans ce filtre,
 * /admin/login?next=https://site-malveillant.com redirige l'administrateur
 * hors du site juste après une connexion réussie — au moment précis où il
 * fait le plus confiance à ce qu'il voit.
 */
function destinationSure(next: string | null): string {
  if (!next) return '/admin';
  if (!next.startsWith('/')) return '/admin';
  if (next.startsWith('//')) return '/admin';   // //evil.com = URL absolue
  return next;
}

/**
 * useSearchParams() force le rendu client : sans Suspense, le prérendu de
 * /admin/login échoue au build. La frontière est ici pour que la carte
 * reste visible pendant que les paramètres d'URL se résolvent.
 */
export default function AdminLoginPage() {
  return (
    <Suspense fallback={<CarteConnexion />}>
      <FormulaireConnexion />
    </Suspense>
  );
}

function FormulaireConnexion() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const champId = useId();

  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) {
      setErreur('Entrez le mot de passe administrateur.');
      return;
    }
    setLoading(true);
    setErreur('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const message = await messageFromResponse(response, 'Mot de passe incorrect.');
        setErreur(message);
        toast.error(message, 'Accès refusé');
        return;
      }
      toast.success('Connexion réussie.');
      router.replace(destinationSure(searchParams.get('next')));
    } catch (err) {
      setErreur('Connexion impossible. Vérifiez votre réseau.');
      toast.fromError(err, 'Connexion impossible. Vérifiez votre réseau.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <CarteConnexion>
      {/* Un vrai <form> : touche « Aller » du clavier mobile, gestionnaires
          de mots de passe et soumission au clavier fonctionnent sans code. */}
      <form onSubmit={submit} noValidate>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <label htmlFor={champId} className="text-sm font-semibold text-forest">
            Mot de passe
          </label>
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="rounded text-sm font-medium text-muted underline-offset-2 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {visible ? 'Masquer' : 'Afficher'}
          </button>
        </div>

        <input
          id={champId}
          name="password"
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          autoFocus
          disabled={loading}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? `${champId}-erreur` : undefined}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (erreur) setErreur('');
          }}
          /* text-base = 16px : en dessous, iOS zoome au focus et casse la mise en page.
             min-h-12 garde une cible tactile confortable. */
          className="w-full min-h-12 rounded-xl border border-border bg-white px-4 text-base text-forest transition-colors placeholder:text-muted focus:border-forest focus:outline-2 focus:outline-offset-1 focus:outline-forest disabled:opacity-60 aria-[invalid]:border-red-600 motion-reduce:transition-none"
        />

        {/* Message en ligne en plus du toast : un toast disparaît, et sur
            téléphone il passe souvent inaperçu au-dessus du clavier. */}
        {erreur && (
          <p
            id={`${champId}-erreur`}
            role="alert"
            className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {erreur}
          </p>
        )}

        <Button type="submit" className="mt-5 w-full" size="lg" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
    </CarteConnexion>
  );
}

/**
 * Habillage de la carte, rendu tel quel pendant le Suspense.
 * Le squelette reprend exactement les mêmes dimensions que le formulaire
 * réel : aucun saut de mise en page quand les paramètres d'URL arrivent.
 */
function CarteConnexion({ children }: { children?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col justify-center bg-cotton px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto w-full max-w-sm">
        <section className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:rounded-3xl sm:p-8">
          <header className="mb-7 flex items-start gap-4">
            <Logo size={44} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Administration
              </p>
              {/* Le nom de la famille en titre, pas « Administration » :
                  ce qu'on veut confirmer d'un coup d'œil, c'est quelle
                  archive on est en train d'ouvrir. */}
              <h1 className="mt-1 font-display text-2xl font-semibold leading-tight text-forest">
                {FAMILLE}
              </h1>
            </div>
          </header>

          {children ?? (
            <>
              <div className="mb-2 h-5 w-28 rounded bg-cotton" />
              <div className="min-h-12 w-full rounded-xl border border-border bg-cotton" />
              <Button className="mt-5 w-full" size="lg" disabled>
                Se connecter
              </Button>
            </>
          )}
        </section>

        <p className="mt-6 text-center text-sm text-muted">
          Espace réservé aux administrateurs de l’arbre.{' '}
          <a
            href="/"
            className="rounded font-medium text-forest underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Retour au site
          </a>
        </p>
      </div>
    </main>
  );
}