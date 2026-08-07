'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Crown,
  GitFork,
  LogOut,
  Menu,
  Newspaper,
  Users,
  X,
} from 'lucide-react';
import Logo from '@/app/components/Logo';
import { cn } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: typeof Users;
  match?: (pathname: string) => boolean;
};

const NAV: NavItem[] = [
  {
    href: '/admin',
    label: 'Fiches',
    icon: Users,
    match: (p) => p === '/admin',
  },
  {
    href: '/admin?onglet=lignees',
    label: 'Lignées',
    icon: GitFork,
    match: (p) => p === '/admin',
  },
  {
    href: '/admin/heritage',
    label: 'Héritage',
    icon: Crown,
    match: (p) => p.startsWith('/admin/heritage'),
  },
  {
    href: '/admin/actualites',
    label: 'Actualités',
    icon: Newspaper,
    match: (p) => p.startsWith('/admin/actualites'),
  },
  {
    href: '/admin/reports',
    label: 'Rapports',
    icon: BarChart3,
    match: (p) => p.startsWith('/admin/reports'),
  },
];

type Props = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  onLogout?: () => void;
  /** Highlight lignées when the parent page manages that tab. */
  activeOnglet?: 'fiches' | 'lignees';
  onNavigateOnglet?: (onglet: 'fiches' | 'lignees') => void;
};

export default function AdminShell({
  children,
  title = 'Console Tamendjong',
  subtitle = 'Gestion généalogique & recensements',
  badge,
  actions,
  onLogout,
  activeOnglet = 'fiches',
  onNavigateOnglet,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOuvert, setMenuOuvert] = useState(false);
  const titreId = useId();

  useEffect(() => {
    if (!menuOuvert) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOuvert]);

  useEffect(() => {
    setMenuOuvert(false);
  }, [pathname, activeOnglet]);

  function estActif(item: NavItem) {
    if (item.href.includes('onglet=lignees')) {
      return pathname === '/admin' && activeOnglet === 'lignees';
    }
    if (item.href === '/admin') {
      return pathname === '/admin' && activeOnglet === 'fiches';
    }
    return item.match?.(pathname) ?? pathname.startsWith(item.href);
  }

  function aller(item: NavItem) {
    if (item.href.includes('onglet=lignees')) {
      if (pathname === '/admin') {
        onNavigateOnglet?.('lignees');
      } else {
        router.push('/admin?onglet=lignees');
      }
      setMenuOuvert(false);
      return;
    }
    if (item.href === '/admin') {
      if (pathname === '/admin') {
        onNavigateOnglet?.('fiches');
      } else {
        router.push('/admin');
      }
      setMenuOuvert(false);
      return;
    }
    setMenuOuvert(false);
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-800 antialiased">
      <a
        href="#admin-contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#102b50]"
      >
        Aller au contenu
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-800/20 bg-[#102b50] text-white shadow-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-14 max-w-7xl items-center gap-2 px-3 sm:min-h-16 sm:gap-3 sm:px-6">
          <button
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e4b94f] lg:hidden"
            aria-expanded={menuOuvert}
            aria-controls="admin-drawer"
            aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMenuOuvert((v) => !v)}
          >
            {menuOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <Logo size={32} priority className="shrink-0 sm:hidden" />
            <Logo size={36} priority className="hidden shrink-0 sm:block" />
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h1
                  id={titreId}
                  className="truncate text-base font-bold tracking-tight text-white sm:text-lg lg:text-xl"
                >
                  {title}
                </h1>
                {badge}
              </div>
              {subtitle && (
                <p className="hidden truncate text-xs text-slate-300 sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {actions}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-rose-600/85 px-3 text-xs font-semibold text-white transition hover:bg-rose-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 sm:px-3.5"
                aria-label="Déconnexion"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop secondary nav */}
        <nav
          className="hidden border-t border-white/10 lg:block"
          aria-label="Navigation administration"
        >
          <div className="mx-auto flex max-w-7xl gap-1 px-6 py-2">
            {NAV.map((item) => {
              const Icon = item.icon;
              const actif = estActif(item);
              const className = cn(
                'inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition',
                actif
                  ? 'bg-white/15 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white',
              );
              if (item.href.startsWith('/admin?') || (item.href === '/admin' && pathname === '/admin')) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={className}
                    aria-current={actif ? 'page' : undefined}
                    onClick={() => aller(item)}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              }
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={className}
                  aria-current={actif ? 'page' : undefined}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          menuOuvert ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!menuOuvert}
      >
        <button
          type="button"
          className={cn(
            'absolute inset-0 bg-[#0a1d38]/55 backdrop-blur-[2px] transition-opacity',
            menuOuvert ? 'opacity-100' : 'opacity-0',
          )}
          aria-label="Fermer le menu"
          onClick={() => setMenuOuvert(false)}
        />
        <aside
          id="admin-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titreId}
          className={cn(
            'absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] flex-col bg-[#102b50] text-white shadow-2xl transition-transform duration-300 ease-out pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]',
            menuOuvert ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <div className="flex items-center gap-2.5">
              <Logo size={32} />
              <span className="text-sm font-bold">Menu admin</span>
            </div>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15"
              aria-label="Fermer"
              onClick={() => setMenuOuvert(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Navigation mobile">
            {NAV.map((item) => {
              const Icon = item.icon;
              const actif = estActif(item);
              const className = cn(
                'inline-flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition',
                actif ? 'bg-[#e4b94f] text-[#102b50]' : 'text-white hover:bg-white/10',
              );
              if (item.href.startsWith('/admin?') || (item.href === '/admin' && pathname === '/admin')) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={className}
                    aria-current={actif ? 'page' : undefined}
                    onClick={() => aller(item)}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              }
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={className}
                  aria-current={actif ? 'page' : undefined}
                  onClick={() => setMenuOuvert(false)}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {onLogout && (
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOuvert(false);
                  onLogout();
                }}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-600/90 text-sm font-semibold text-white"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          )}
        </aside>
      </div>

      <div id="admin-contenu">{children}</div>
    </div>
  );
}
