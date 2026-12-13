import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

/**
 * Tab antar-rute untuk layar yang dilebur (K24): mis. Kolaborasi aktif | Arsip selesai.
 * Tiap tab tetap rute sendiri (bisa dibagikan/di-deep-link), tetapi hanya satu item menu.
 * L2: di mobile lebar sama (grid), di desktop selebar isi.
 */
export function ScreenTabs({ label, tabs }: { label: string; tabs: { to: string; label: string }[] }) {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label={label}
      className="grid w-full grid-cols-2 gap-1 rounded-md bg-muted p-1 sm:inline-flex sm:w-auto"
    >
      {tabs.map((tab) => {
        const active = pathname === tab.to;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center justify-center rounded px-3 text-sm font-medium sm:min-h-9',
              active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
