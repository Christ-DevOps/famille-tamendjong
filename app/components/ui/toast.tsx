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

const STYLES: Record<ToastTone, string> = {
  error: 'border-red-200 bg-white text-ink',
  success: 'border-emerald-200 bg-white text-ink',
  info: 'border-line bg-white text-ink',
  warning: 'border-amber-200 bg-white text-ink',
};

const ACCENT: Record<ToastTone, string> = {
  error: 'text-red-600',
  success: 'text-success',
  info: 'text-blue',
  warning: 'text-amber-600',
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
      setToasts((prev) => [...prev.slice(-4), item]);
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

  // Signale les coupures / retours réseau globalement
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

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:items-end sm:pr-4"
        aria-live="polite"
        aria-relevant="additions"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const Icon = t.tone === 'warning' && t.title === 'Hors ligne' ? WifiOff : ICONS[t.tone];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                className={cn(
                  'pointer-events-auto flex w-full max-w-sm gap-3 rounded-2xl border px-4 py-3 shadow-[0_12px_32px_rgba(16,43,80,0.14)]',
                  STYLES[t.tone]
                )}
                role="status"
              >
                <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', ACCENT[t.tone])} aria-hidden />
                <div className="min-w-0 flex-1">
                  {t.title && (
                    <p className="text-sm font-bold text-navy">{t.title}</p>
                  )}
                  {t.description && (
                    <p className="mt-0.5 text-sm leading-snug text-muted">{t.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  className="shrink-0 rounded-lg p-1 text-muted hover:bg-cream hover:text-navy"
                  aria-label="Fermer"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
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
