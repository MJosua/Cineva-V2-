import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  CheckSquare,
  ClipboardCheck,
  FolderKanban,
  Home,
  Layers,
  LogOut,
  Plus,
  User,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { logoutUser } from '@/store/slices/authSlice';
import { kolPilotApi } from '@/features/cineva-kol/kolPilotApi';
import { hasHqAccess } from './roleLanding';

export const CINEVA_OPS_HEADER_TITLE = 'Cineva Operations';
export const CINEVA_OPS_HEADER_SUBTITLE = 'KOL & Campaign Workspace';

/** Window event desks dispatch after a change that moves the sidebar counters (e.g. applicant confirmed). */
export const OPS_REFRESH_EVENT = 'cineva:ops-refresh';
/** Counters are refreshed at most once per window on navigation; the event above bypasses it. */
const BADGE_MIN_INTERVAL_MS = 60_000;

const OPS_QUICK_ACTIONS = [
  { title: 'Terbitkan Job', url: '/kol/admin?new=1', icon: Plus },
  { title: 'Buat Campaign', url: '/cineva/hq/campaigns?new=1', icon: Plus },
] as const;

const OPS_NAV_GROUPS = [
  {
    label: 'Harian',
    items: [
      { title: 'Ringkasan Hari Ini', url: '/ops/today', icon: Home },
    ],
  },
  {
    label: 'Operasional KOL',
    items: [
      { title: 'Job & Pelamar', url: '/kol/admin', icon: Briefcase },
      { title: 'Campaign & Matrix', url: '/cineva/hq/campaigns', icon: FolderKanban },
      { title: 'Review & QC', url: '/kol/admin/review', icon: ClipboardCheck },
    ],
  },
  {
    label: 'Lainnya / Portal',
    items: [
      { title: 'Content Studio', url: '/ops/studio', icon: Layers },
      { title: 'Portal Brand', url: '/brand', icon: BarChart3 },
      { title: 'Approval HOTS', url: '/task-list', icon: CheckSquare },
    ],
  },
] as const;

const OPS_NAV_URLS: string[] = OPS_NAV_GROUPS.flatMap((group) => group.items.map((item) => item.url));

/** The most specific nav url that owns the path, so `/kol/admin/review` does not also light up `/kol/admin`. */
function activeNavUrl(pathname: string): string | undefined {
  return OPS_NAV_URLS
    .filter((url) => pathname === url || pathname.startsWith(`${url}/`))
    .sort((a, b) => b.length - a.length)[0];
}

export function CinevaOpsSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { setOpenMobile } = useSidebar();
  const user = useAppSelector((state) => state.auth.user);
  const [pendingApplicants, setPendingApplicants] = useState<number | null>(null);
  const [pendingIsPartial, setPendingIsPartial] = useState(false);
  const lastFetchAt = useRef(0);

  const displayName =
    [user?.firstname, user?.lastname].filter(Boolean).join(' ') ||
    user?.username ||
    'Ops Team';

  const handleLogout = () => {
    void dispatch(logoutUser()).then(() => {
      navigate('/login', { replace: true });
    });
  };

  // One request (first page of admin jobs) feeds the "Job & Pelamar" counter; there is no per-campaign fan-out here.
  const refreshBadges = useCallback((force: boolean, signal?: AbortSignal) => {
    const now = Date.now();
    if (!force && now - lastFetchAt.current < BADGE_MIN_INTERVAL_MS) return;
    lastFetchAt.current = now;
    kolPilotApi.adminJobs(undefined, undefined, signal)
      .then((page) => {
        if (signal?.aborted) return;
        setPendingApplicants(page.items.reduce((sum, job) => sum + job.pending, 0));
        setPendingIsPartial(page.nextCursor !== null);
      })
      .catch(() => { if (!signal?.aborted) setPendingApplicants(null); });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshBadges(false, controller.signal);
    return () => controller.abort();
  }, [location.pathname, refreshBadges]);

  useEffect(() => {
    const controller = new AbortController();
    const onRefresh = () => refreshBadges(true, controller.signal);
    window.addEventListener(OPS_REFRESH_EVENT, onRefresh);
    return () => {
      window.removeEventListener(OPS_REFRESH_EVENT, onRefresh);
      controller.abort();
    };
  }, [refreshBadges]);

  const activeUrl = activeNavUrl(location.pathname);
  const itemClass = 'flex min-h-[44px] items-center gap-3 rounded-md px-3 py-2 text-sm font-medium md:min-h-0';

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <Link
          to="/ops/today"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground font-bold text-sm">
            C
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-base font-semibold text-sidebar-foreground">Cineva</p>
            <p className="truncate text-xs text-sidebar-foreground/75">Operations Desk</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="p-1">
        <SidebarGroup aria-label="Aksi cepat">
          <SidebarGroupContent>
            <SidebarMenu>
              {OPS_QUICK_ACTIONS.map((action) => (
                <SidebarMenuItem key={action.url}>
                  <SidebarMenuButton asChild tooltip={action.title}>
                    <Link
                      to={action.url}
                      onClick={() => setOpenMobile(false)}
                      className={cn(
                        itemClass,
                        'border border-sidebar-primary/40 bg-sidebar-primary/10 font-semibold text-sidebar-foreground hover:bg-sidebar-primary/20',
                      )}
                    >
                      <action.icon className="h-4 w-4 shrink-0" />
                      <span>{action.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {OPS_NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/70">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = activeUrl === item.url;
                  const badge = item.url === '/kol/admin' && pendingApplicants ? pendingApplicants : 0;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild tooltip={item.title} isActive={active}>
                        <Link
                          to={item.url}
                          onClick={() => setOpenMobile(false)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(itemClass, active && 'bg-sidebar-accent text-sidebar-accent-foreground')}
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                      {badge > 0 && (
                        <SidebarMenuBadge
                          aria-label={`${badge}${pendingIsPartial ? ' atau lebih' : ''} pelamar menunggu`}
                          className="bg-sidebar-primary text-sidebar-primary-foreground peer-data-[size=default]/menu-button:top-1/2 peer-data-[size=default]/menu-button:-translate-y-1/2"
                        >
                          {badge > 99 ? '99+' : badge}{pendingIsPartial && badge <= 99 ? '+' : ''}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="mb-3 flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{displayName}</p>
            <p className="truncate text-xs text-sidebar-foreground/70">
              {hasHqAccess(user) ? 'Admin / HQ Ops' : String(user?.role_name || 'Admin / HQ Ops')}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="min-h-[44px] w-full justify-start border-stone-300 bg-white text-stone-800 hover:bg-stone-100 hover:text-stone-900 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:px-2 md:min-h-0"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4 group-data-[collapsible=icon]:mr-0" />
          <span className="group-data-[collapsible=icon]:hidden">Keluar</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
