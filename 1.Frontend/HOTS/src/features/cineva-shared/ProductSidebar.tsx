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
import { productNavigationGroups } from './navigation';
import type { Product } from './model';

export function ProductSidebar({
  product,
  basePath,
}: {
  product: Product;
  basePath: string;
}) {
  const { setOpenMobile } = useSidebar();
  const location = useLocation();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOpenMobile(false);
  }, [location.pathname, setOpenMobile]);

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <Badge variant="secondary" className="mt-2 w-fit">
          {location.pathname.endsWith('/reference') ? 'Excel live · hanya baca' : 'Workspace aktif'}
        </Badge>
      </SidebarHeader>

      <SidebarContent className="px-1 py-2">
        {productNavigationGroups[product].map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.id]);
          const hasActiveItem = group.items.some(
            (item) => location.pathname === `${basePath}/${product}/${item.key}`
          );
          const expanded = !isCollapsed || hasActiveItem;
          return (
            <SidebarGroup key={group.id} className="py-1">
              <SidebarGroupLabel asChild>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                >
                  <span>{group.label}</span>
                  {expanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  )}
                </button>
              </SidebarGroupLabel>
              {expanded && (
                <SidebarMenu>
                  {group.items.map((item) => {
                    const target = `${basePath}/${product}/${item.key}`;
                    return (
                      <SidebarMenuItem key={item.key}>
                        <SidebarMenuButton asChild isActive={location.pathname === target}>
                          <NavLink to={target} onClick={() => setOpenMobile(false)}>
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="space-y-3 border-t border-sidebar-border p-4">
        {product === 'hq' && (
          <>
            <p className="text-xs font-medium uppercase tracking-wide text-sidebar-foreground/80">
              Beralih produk
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                className="rounded-md border border-sidebar-primary px-2 py-2 text-center text-sm text-sidebar-primary"
                to={`${basePath}/hq/dashboard`}
                onClick={() => setOpenMobile(false)}
              >
                Cineva HQ
              </Link>
              <Link
                className="rounded-md border border-sidebar-border px-2 py-2 text-center text-sm hover:bg-sidebar-accent"
                to={`${basePath}/creator/dashboard`}
                onClick={() => setOpenMobile(false)}
              >
                Creator Space
              </Link>
            </div>
          </>
        )}
        <p className="text-xs text-sidebar-foreground/70">Cineva · HOTS Foundation</p>
      </SidebarFooter>
    </Sidebar>
  );
}
