import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BarChart3, CheckSquare, LayoutDashboard, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { logoutUser } from '@/store/slices/authSlice';
import { CinevaVendorTheme } from '../cineva-shared/CinevaVendorTheme';

const brandTabs = [
  { to: '/brand', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/brand/approvals', label: 'Approval Draft', icon: CheckSquare, end: false },
  { to: '/brand/reports', label: 'Laporan Campaign', icon: BarChart3, end: false },
];

/**
 * Closed Brand/Client Portal shell:
 * - Scoped in CinevaVendorTheme (brown/gold/white)
 * - 3 flat domain navigation items, zero HOTS ticketing links, zero download/export controls
 * - 44px touch targets on mobile and desktop
 */
export function BrandShell({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(state => state.auth.user);

  const handleLogout = () => {
    void dispatch(logoutUser()).then(() => {
      navigate('/login', { replace: true });
    });
  };

  const displayName = [user?.firstname, user?.lastname].filter(Boolean).join(' ') || user?.username || 'Brand Client';

  return (
    <CinevaVendorTheme>
      <div className="min-h-dvh bg-background text-foreground">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight">Cineva Brand Portal</p>
              <p className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-primary" />
                <span>Akun tertutup · Tampilan web hanya baca (tanpa unduhan)</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <nav aria-label="Navigasi Brand Portal" className="hidden gap-1 md:flex">
                {brandTabs.map(tab => (
                  <BrandNavLink key={tab.to} {...tab} />
                ))}
              </nav>
              <span className="hidden items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
                <User aria-hidden className="h-3.5 w-3.5" />
                <span className="max-w-[140px] truncate">{displayName}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Keluar"
                title="Keluar"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LogOut aria-hidden className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:pb-10">{children}</main>

        <nav
          aria-label="Navigasi Brand Portal"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background md:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-3">
            {brandTabs.map(tab => (
              <BrandNavLink key={tab.to} {...tab} stacked />
            ))}
          </div>
        </nav>
      </div>
    </CinevaVendorTheme>
  );
}

function BrandNavLink({
  to,
  label,
  icon: Icon,
  end,
  stacked = false,
}: {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end: boolean;
  stacked?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        [
          'flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          stacked ? 'flex-col py-2 text-xs' : '',
          isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
        ].join(' ')
      }
    >
      <Icon aria-hidden className="h-5 w-5" />
      <span className="truncate">{label}</span>
    </NavLink>
  );
}
