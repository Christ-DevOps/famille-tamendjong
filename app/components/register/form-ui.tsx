import { cn } from '@/lib/utils';

export function inputClass(hasError?: boolean) {
  return cn(
    'w-full min-h-12 max-w-full rounded-xl border bg-white px-4 text-base text-ink appearance-none',
    'scroll-mt-28',
    'focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30',
    hasError ? 'border-gold-hover' : 'border-border'
  );
}

export function Field({
  label,
  children,
  error,
  required,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="w-full min-w-0 scroll-mt-28">
      <label className="mb-2 block text-sm font-semibold text-indigo">
        {label}
        {required && <span className="text-gold-hover"> *</span>}
        {hint && <span className="mt-0.5 block text-xs font-normal text-muted">{hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-gold-hover" role="alert">{error}</p>}
    </div>
  );
}

export function Seg({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-12 rounded-xl border text-sm font-semibold transition-colors',
        active
          ? 'border-indigo bg-indigo text-white'
          : 'border-border bg-white text-indigo hover:bg-cotton'
      )}
    >
      {children}
    </button>
  );
}
