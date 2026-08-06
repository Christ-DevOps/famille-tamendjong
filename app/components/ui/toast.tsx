'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, WifiOff, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getErrorMessage, isOffline } from '@/lib/network-error';

export type ToastTone = 'error' | 'success' | 'info' | 'warning';

export type ToastInput = {
  title?: string;
  description?: string;
  tone?: ToastTone;
  duration?: number;
};

type ToastItem = ToastInput & {
  id: string;
  tone: ToastTone;
};

type ToastApi = {
  push: (toast: ToastInput) => string;
  dismiss: (id: string) => void;
  success: (description: string, title?: string) => string;
  info: (description: string, title?: string) => string;
  warning: (description: string, title?: string) => string;
  error: (description: string, title?: string) => string;
  /** Classifie une erreur (réseau / offline / API) et affiche un toast. */
  fromError: (error: unknown, fallback?: string) => string;
};

const ToastContext = createContext<ToastApi | null>(null);

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
  warning: WifiOff,
};

const ACCENT: Record<ToastTone, string> = {
  error: 'text-rose-600',
  success: 'text-emerald-600',
  info: 'text-[#102b50]',
  warning: 'text-amber-600',
};

const RING: Record<ToastTone, string> = {
  error: 'ring-rose-200/80',
  success: 'ring-emerald-200/80',
  info: 'ring-slate-200/80',
  warning: 'ring-amber-200/80',
};

let idSeq = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (toast: ToastInput) => {
      const id = `toast-${++idSeq}-${Date.now()}`;
      const tone = toast.tone ?? 'info';
      const item: ToastItem = { id, tone, ...toast };
      setToasts((prev) => [...prev.slice(-2), item]);
      const duration = toast.duration ?? (tone === 'error' ? 6000 : 4000);
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      push,
      dismiss,
      success: (description, title = 'Succès') =>
        push({ tone: 'success', title, description }),
      info: (description, title) => push({ tone: 'info', title, description }),
      warning: (description, title = 'Attention') =>
        push({ tone: 'warning', title, description }),
      error: (description, title = 'Erreur') =>
        push({ tone: 'error', title, description }),
      fromError: (error, fallback) => {
        const description = getErrorMessage(error, fallback);
        const title = isOffline() || description.toLowerCase().includes('internet') || description.toLowerCase().includes('connexion')
          ? 'Connexion'
          : 'Erreur';
        return push({
          tone: isOffline() ? 'warning' : 'error',
          title,
          description,
        });
      },
    }),
    [push, dismiss]
  );

  useEffect(() => {
    const onOffline = () =>
      api.warning(
        'Connexion Internet perdue. Vos saisies restent sur cet appareil.',
        'Hors ligne'
      );
    const onOnline = () =>
      api.success('Connexion Internet rétablie.', 'En ligne');
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [api]);

  const visible = toasts.length > 0;

  return (
    <ToastContext.Provider value={api}>
      {children}

      <AnimatePresence>
        {visible && (
          <motion.div
            key="toast-veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center px-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {/* Fond flou / fluide derrière le toast */}
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,43,80,0.28),rgba(10,29,56,0.18)_45%,transparent_75%)] backdrop-blur-[6px]"
              aria-hidden
            />
            <div className="toast-flow-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden />

            <div className="relative z-[101] flex w-full max-w-md flex-col items-center gap-3">
              <AnimatePresence initial={false}>
                {toasts.map((t) => {
                  const Icon = t.tone === 'warning' && t.title === 'Hors ligne' ? WifiOff : ICONS[t.tone];
                  return (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: 16, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className={cn(
                        'pointer-events-auto flex w-full gap-3 rounded-2xl border border-white/50 px-5 py-4 shadow-[0_20px_50px_rgba(16,43,80,0.22)] ring-1',
                        'bg-white/75 backdrop-blur-xl',
                        RING[t.tone]
                      )}
                      role="status"
                    >
                      <div
                        className={cn(
                          'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80 shadow-sm',
                          ACCENT[t.tone]
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                      </div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        {t.title && (
                          <p className="text-sm font-bold tracking-tight text-[#102b50]">{t.title}</p>
                        )}
                        {t.description && (
                          <p className="mt-0.5 text-sm leading-snug text-slate-600">{t.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => dismiss(t.id)}
                        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/70 hover:text-[#102b50]"
                        aria-label="Fermer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast doit être utilisé dans un ToastProvider.');
  }
  return ctx;
}
