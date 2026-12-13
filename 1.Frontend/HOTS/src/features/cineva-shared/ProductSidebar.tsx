import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar';
import { Badge } from '@/components/ui/badge';
import { menuKeyFor, productNavigationGroups, type NavItem } from './navigation';
import type { Product } from './model';

const GROUPS_KEY = 'cineva_nav_groups';

const productLinkClass = (current: boolean) =>
  current
    ? 'flex min-h-11 items-center justify-center rounded-md border border-sidebar-primary px-2 py-2 text-center text-sm text-sidebar-primary'
    : 'flex min-h-11 items-center justify-center rounded-md border border-sidebar-border px-2 py-2 text-center text-sm hover:bg-sidebar-accent';

export function ProductSidebar({
  product,
  basePath,
}: {
  product: Product;
  basePath: string;
}) {
  const { setOpenMobile } = useSidebar();
  const location = useLocation();
  // Grup sekunder tertutup secara default; pilihan buka/tutup diingat selama sesi.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(GROUPS_KEY) ?? '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setOpenMobile(false);
  }, [location.pathname, setOpenMobile]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        sessionStorage.setItem(GROUPS_KEY, JSON.stringify(next));
      } catch {
        /* sessionStorage unavailable */
      }
      return next;
    });
  };

  const groups = productNavigationGroups[product];
  // Menu utama = item bertanda `primary` (sama dengan bar bawah mobile). Sebelum dipilih, Dashboard yang dipin.
  const flagged = groups.flatMap((group) => group.items).filter((item) => item.primary);
  const pinned = flagged.length ? flagged : groups[0].items.slice(0, 1);
  const pinnedKeys = new Set(pinned.map((item) => item.key));
  const prefix = `${basePath}/${product}/`;
  const screen = location.pathname.startsWith(prefix) ? location.pathname.slice(prefix.length).split('/')[0] : '';
  // Layar tersembunyi (mis. arsip, bantuan) menyalakan item induknya di menu.
  const isActive = (key: string) => menuKeyFor(product, screen) === key;
  const renderItem = (item: NavItem) => {
    const target = `${basePath}/${product}/${item.key}`;
    return (
      <SidebarMenuItem key={item.key}>
        <SidebarMenuButton asChild isActive={isActive(item.key)} className="h-11 text-sm md:h-8">
          <NavLink to={target} onClick={() => setOpenMobile(false)}>
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border text-sidebar-foreground">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              to={`${basePath}/${product}/dashboard`}
              className="text-xl font-semibold tracking-tight"
              onClick={() => setOpenMobile(false)}
            >
              Cineva<span className="text-sidebar-primary">.</span>
            </Link>
            <p className="text-xs text-sidebar-foreground/80">
              {product === 'hq' ? 'Production house workspace' : 'Creator workspace'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setOpenMobile(false)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <Badge variant="secondary" className="mt-2 w-fit">
          {location.pathname.endsWith('/reference') ? 'Excel live · hanya baca' : 'Workspace aktif'}
        </Badge>
      </SidebarHeader>

      <SidebarContent className="px-1 py-2">
        <SidebarGroup className="py-1" aria-label="Menu utama">
          <SidebarMenu>{pinned.map(renderItem)}</SidebarMenu>
        </SidebarGroup>
        {groups.map((group) => {
          const items = group.items.filter((item) => !pinnedKeys.has(item.key));
          if (!items.length) return null;
          // Grup yang memuat halaman aktif selalu terbuka supaya posisi pengguna terlihat.
          const expanded = Boolean(openGroups[group.id]) || items.some((item) => isActive(item.key));
          return (
            <SidebarGroup key={group.id} className="py-0.5">
              <SidebarGroupLabel asChild>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between min-h-11 rounded-md px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground md:min-h-9"
                >
                  <span>{group.label}</span>
                  <span className="flex items-center gap-1.5">
                    {!expanded && (
                      <span className="rounded-full bg-sidebar-accent px-1.5 text-xs font-medium normal-case tracking-normal">
                        {items.length}
                      </span>
                    )}
                    {expanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </SidebarGroupLabel>
              {expanded && <SidebarMenu>{items.map(renderItem)}</SidebarMenu>}
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="space-y-3 border-t border-sidebar-border p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-sidebar-foreground/80">
          Beralih produk
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Link
            className={productLinkClass(product === 'hq')}
            aria-current={product === 'hq' ? 'page' : undefined}
            to={`${basePath}/hq/dashboard`}
            onClick={() => setOpenMobile(false)}
          >
            Cineva HQ
          </Link>
          <Link
            className={productLinkClass(product === 'creator')}
            aria-current={product === 'creator' ? 'page' : undefined}
            to={`${basePath}/creator/dashboard`}
            onClick={() => setOpenMobile(false)}
          >
            Creator Space
          </Link>
        </div>
        <p className="text-xs text-sidebar-foreground/70">Cineva · HOTS Foundation</p>
      </SidebarFooter>
    </Sidebar>
  );
}
