import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  CheckSquare,
  ClipboardCheck,
  FolderKanban,
  Home,
  Layers,
  Layers3,
  LogOut,
  MapPin,
  Megaphone,
  User,
  Users,
  Workflow,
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
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { logoutUser } from '@/store/slices/authSlice';
import { hasHqAccess } from './roleLanding';

export const CINEVA_OPS_HEADER_TITLE = 'Cineva Operations';
export const CINEVA_OPS_HEADER_SUBTITLE = 'KOL & Campaign Workspace';

const OPS_NAV_GROUPS = [
  {
    label: 'Hari Ini',
    items: [
      { title: 'Ringkasan Hari Ini', url: '/ops/today', icon: Home },
    ],
  },
  {
    label: 'Campaigns & Sourcing',
    items: [
      { title: 'Job & Pelamar', url: '/kol/admin', icon: Briefcase },
      { title: 'Simulasi & Planner', url: '/cineva/hq/campaigns', icon: FolderKanban },
      { title: 'Campaigns', url: '/job-marketplace/campaigns', icon: Megaphone },
      { title: 'Batches', url: '/job-marketplace/batches', icon: Layers3 },
      { title: 'Locations', url: '/job-marketplace/locations', icon: MapPin },
    ],
  },
  {
    label: 'Review & Workflow',
    items: [
      { title: 'Review & QC', url: '/kol/admin/review', icon: ClipboardCheck },
      { title: 'Content Studio', url: '/ops/studio', icon: Layers },
      { title: 'Talent Flow', url: '/job-marketplace/talent-assignments', icon: Users },
      { title: 'Content Flow', url: '/job-marketplace/content-workflow', icon: Workflow },
    ],
  },
  {
    label: 'Brand & Keuangan',
    items: [
      { title: 'Portal Brand', url: '/brand', icon: BarChart3 },
      { title: 'Approval HOTS', url: '/task-list', icon: CheckSquare },
    ],
  },
] as const;

export function CinevaOpsSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { setOpenMobile } = useSidebar();
  const user = useAppSelector((state) => state.auth.user);

  const displayName =
    [user?.firstname, user?.lastname].filter(Boolean).join(' ') ||
    user?.username ||
    'Ops Team';

  const handleLogout = () => {
    void dispatch(logoutUser()).then(() => {
      navigate('/login', { replace: true });
    });
  };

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
        {OPS_NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/70">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = location.pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild tooltip={item.title} isActive={active}>
                        <Link
                          to={item.url}
                          onClick={() => setOpenMobile(false)}
                          className={cn(
                            'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium',
                            active && 'bg-sidebar-accent text-sidebar-accent-foreground',
                          )}
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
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
          className="w-full justify-start border-stone-300 bg-white text-stone-800 hover:bg-stone-100 hover:text-stone-900 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:px-2"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4 group-data-[collapsible=icon]:mr-0" />
          <span className="group-data-[collapsible=icon]:hidden">Keluar</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
