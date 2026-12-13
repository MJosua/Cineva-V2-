import { Link, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { menuKeyFor, productNavigation, type NavItem } from './navigation';
import type { Product } from './model';

/** Max 4 primary destinations per product; slot 5 is always "Menu" (opens the drawer). */
export function getPrimaryNav(product: Product): NavItem[] {
  return productNavigation[product].filter((item) => item.primary).slice(0, 4);
}

const itemClass =
  'relative flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium text-muted-foreground';
const activeClass =
  'text-primary font-semibold after:absolute after:inset-x-4 after:top-0 after:h-0.5 after:rounded-full after:bg-current';

export function CinevaBottomNav({ product, basePath }: { product: Product; basePath: string }) {
  const location = useLocation();
  const { openMobile, setOpenMobile } = useSidebar();
  const items = getPrimaryNav(product);
  if (items.length === 0) return null;

  const prefix = `${basePath}/${product}/`;
  const screen = location.pathname.startsWith(prefix) ? location.pathname.slice(prefix.length).split('/')[0] : '';
  const activeKey = menuKeyFor(product, screen);
  const anyActive = items.some((item) => item.key === activeKey);

  return (
    <nav
      aria-label="Navigasi utama"
      data-cineva-bottom-nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const target = `${basePath}/${product}/${item.key}`;
          const active = item.key === activeKey;
          return (
            <li key={item.key} className="min-w-0">
              <Link
                to={target}
                aria-current={active ? 'page' : undefined}
                className={cn(itemClass, active && activeClass)}
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
                <span className="max-w-full truncate leading-tight">{item.shortLabel ?? item.label}</span>
              </Link>
            </li>
          );
        })}
        <li className="col-start-5 min-w-0">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMobile}
            onClick={() => setOpenMobile(true)}
            className={cn(itemClass, !anyActive && activeClass)}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            <span className="max-w-full truncate leading-tight">Menu</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
