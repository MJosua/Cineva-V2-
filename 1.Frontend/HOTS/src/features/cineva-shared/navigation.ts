import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  Calculator,
  CalendarDays,
  Wallet,
  Archive,
  Bell,
  Sparkles,
  Layers,
  BarChart3,
} from 'lucide-react';
import type { Product } from './model';

export interface NavItem {
  key: string;
  label: string;
  icon: LucideIcon;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const productNavigationGroups: Record<Product, NavGroup[]> = {
  hq: [
    {
      id: 'ringkasan',
      label: 'Ringkasan',
      items: [{ key: 'dashboard', label: 'Dashboard HQ', icon: LayoutDashboard }],
    },
    {
      id: 'campaign-kerja',
      label: 'Campaign & Kerja',
      items: [
        { key: 'campaigns', label: 'Campaign operations', icon: Layers },
        { key: 'projects', label: 'Projects', icon: BriefcaseBusiness },
        { key: 'clients', label: 'Brand & clients', icon: Users },
        { key: 'calendar', label: 'Crew & schedule', icon: CalendarDays },
      ],
    },
    {
      id: 'konten-studio',
      label: 'Konten & Studio',
      items: [
        { key: 'studio', label: 'Content Studio', icon: Sparkles },
        { key: 'services', label: 'Layanan & inquiry', icon: BriefcaseBusiness },
        { key: 'support', label: 'Inbox CS', icon: Users },
      ],
    },
    {
      id: 'laporan-keuangan',
      label: 'Laporan & Keuangan',
      items: [
        { key: 'assessment', label: 'Laporan brand', icon: BarChart3 },
        { key: 'estimator', label: 'Budget estimator', icon: Calculator },
        { key: 'payments', label: 'Pembayaran', icon: Wallet },
        { key: 'plans', label: 'Paket layanan', icon: Sparkles },
        { key: 'archive', label: 'Arsip', icon: Archive },
      ],
    },
  ],
  creator: [
    {
      id: 'ringkasan',
      label: 'Ringkasan',
      items: [
        { key: 'dashboard', label: 'Dashboard Creator', icon: LayoutDashboard },
        { key: 'reminders', label: 'Pengingat', icon: Bell },
      ],
    },
    {
      id: 'campaign-kerja',
      label: 'Campaign & Kerja',
      items: [
        { key: 'campaigns', label: 'Assignment campaign', icon: Layers },
        { key: 'jobs', label: 'Kolaborasi', icon: BriefcaseBusiness },
        { key: 'calendar', label: 'Kalender visit', icon: CalendarDays },
        { key: 'reference', label: 'Akun referensi Excel', icon: Users },
      ],
    },
    {
      id: 'konten-studio',
      label: 'Konten & Studio',
      items: [
        { key: 'studio', label: 'Content Studio', icon: Sparkles },
        { key: 'assistant', label: 'Cineva Assistant', icon: Sparkles },
        { key: 'services', label: 'Layanan Cineva', icon: BriefcaseBusiness },
        { key: 'support', label: 'Bantuan & CS', icon: Users },
      ],
    },
    {
      id: 'laporan-keuangan',
      label: 'Laporan & Keuangan',
      items: [
        { key: 'payments', label: 'Pembayaran', icon: Wallet },
        { key: 'subscription', label: 'Paket Creator', icon: Layers },
        { key: 'archive', label: 'Arsip selesai', icon: Archive },
      ],
    },
  ],
};

// Flat navigation list preserved for route title lookup and backward compatibility; Dashboard is #1.
export const productNavigation: Record<Product, NavItem[]> = {
  hq: productNavigationGroups.hq.flatMap((group) => group.items),
  creator: productNavigationGroups.creator.flatMap((group) => group.items),
};
