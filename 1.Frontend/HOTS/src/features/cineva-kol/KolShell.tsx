import { useEffect, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { BriefcaseBusiness, ClipboardCheck, ClipboardList, Search } from 'lucide-react';
import { CinevaVendorTheme } from '../cineva-shared/CinevaVendorTheme';
import { kolPilotApi } from './kolPilotApi';

const tabs = [
  { to: '/kol/jobs', label: 'Cari Job', icon: Search },
  { to: '/kol/mine', label: 'Job Saya', icon: ClipboardList },
  { to: '/kol/admin', label: 'Admin', icon: BriefcaseBusiness },
  { to: '/kol/admin/review', label: 'Review', icon: ClipboardCheck },
];

/**
 * Creator Space shell: one column up to tablet width with a bottom tab bar (safe-area aware, 44px targets);
 * the same links become a top menu from md. The Admin tab only appears for accounts the server lets into the desk; the server still decides every action.
 */
export function KolShell({ children }: { children: ReactNode }) {
  const [canAdmin, setCanAdmin] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void kolPilotApi.canUseAdminDesk(controller.signal).then(allowed => { if (!controller.signal.aborted) setCanAdmin(allowed); });
    return () => controller.abort();
  }, []);
  const visible = tabs.filter(tab => canAdmin || !tab.to.startsWith('/kol/admin'));
  return (
    <CinevaVendorTheme>
      <div className="min-h-dvh bg-background text-foreground">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
            <p className="text-base font-semibold tracking-tight">Cineva Creator Space</p>
            <nav aria-label="Menu utama" className="hidden gap-1 md:flex">
              {visible.map(tab => <TabLink key={tab.to} {...tab} />)}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 md:pb-10">{children}</main>
        <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="mx-auto grid max-w-5xl" style={{ gridTemplateColumns: `repeat(${visible.length}, minmax(0, 1fr))` }}>
            {visible.map(tab => <TabLink key={tab.to} {...tab} stacked />)}
          </div>
        </nav>
      </div>
    </CinevaVendorTheme>
  );
}

function TabLink({ to, label, icon: Icon, stacked = false }: { to: string; label: string; icon: typeof Search; stacked?: boolean }) {
  return (
    <NavLink to={to} end className={({ isActive }) => [
      'flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      stacked ? 'flex-col py-2 text-xs' : '',
      isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
    ].join(' ')}>
      <Icon aria-hidden className="h-5 w-5" />{label}
    </NavLink>
  );
}

export function ScreenTitle({ title, hint }: { title: string; hint?: string }) {
  return <div className="mb-4"><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}</div>;
}

/** Shared list states so every screen explains loading, empty and failure the same way. */
export function ListState({ state, error, onRetry, emptyTitle, emptyHint, isEmpty, children }: {
  state: 'loading' | 'ready' | 'error'; error: string; onRetry: () => void; emptyTitle: string; emptyHint?: string; isEmpty: boolean; children: ReactNode;
}) {
  if (state === 'loading') return <p role="status" className="py-10 text-center text-sm text-muted-foreground">Memuat…</p>;
  if (state === 'error') {
    return <div role="alert" className="rounded-md border border-destructive p-4 text-sm"><p className="text-destructive">{error}</p>
      <button type="button" onClick={onRetry} className="mt-3 min-h-[44px] rounded-md border border-border px-4 font-medium">Coba lagi</button></div>;
  }
  if (isEmpty) return <div className="rounded-md border border-dashed border-border p-8 text-center"><p className="font-medium">{emptyTitle}</p>{emptyHint && <p className="mt-1 text-sm text-muted-foreground">{emptyHint}</p>}</div>;
  return <>{children}</>;
}
