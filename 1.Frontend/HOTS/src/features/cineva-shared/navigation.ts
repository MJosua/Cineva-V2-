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
  LifeBuoy,
} from 'lucide-react';
import type { Product } from './model';

export interface NavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Shown in the mobile bottom bar (CinevaBottomNav). Max 4 per product; slot 5 is always "Menu". */
  primary?: boolean;
  /** One-word bottom-bar label. Must be a substring of `label` so voice control still matches (WCAG 2.5.3). */
  shortLabel?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

// TODO(human): pilih menu utama. Tambahkan `primary: true` (opsional `shortLabel` satu kata yang ada di
// dalam `label`) ke tepat 4 item `creator` (dari 7 di bawah) dan 4 item `hq`. Item ini dipin di sidebar
// ("Menu utama") dan menjadi bar bawah mobile; sisanya tetap di grup / slot "Menu".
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
  // K24: 13 menu → 7 tujuan. Layar yang dilebur tetap punya rute (lihat productHiddenScreens).
  creator: [
    {
      id: 'kerja',
      label: 'Kerja',
      items: [
        { key: 'dashboard', label: 'Dashboard Creator', icon: LayoutDashboard },
        { key: 'campaigns', label: 'Assignment campaign', icon: Layers },
        { key: 'jobs', label: 'Kolaborasi', icon: BriefcaseBusiness },
        { key: 'calendar', label: 'Kalender visit', icon: CalendarDays },
      ],
    },
    {
      id: 'studio-keuangan',
      label: 'Studio & Keuangan',
      items: [
        { key: 'studio', label: 'Content Studio', icon: Sparkles },
        { key: 'payments', label: 'Pembayaran', icon: Wallet },
        { key: 'services', label: 'Bantuan & Layanan', icon: LifeBuoy },
      ],
    },
  ],
};

/**
 * Rute yang tidak tampil di menu (L6: satu fungsi satu tempat), tetapi tetap bisa dibuka lewat
 * tab halaman induk, header kanan, atau link langsung. `parent` = item menu yang ikut aktif.
 */
export interface HiddenScreen extends NavItem {
  parent?: string;
}

export const productHiddenScreens: Record<Product, HiddenScreen[]> = {
  hq: [],
  creator: [
    { key: 'archive', label: 'Kolaborasi', icon: Archive, parent: 'jobs' },
    { key: 'assistant', label: 'Cineva Assistant', icon: Sparkles, parent: 'jobs' },
    { key: 'support', label: 'Bantuan & Layanan', icon: LifeBuoy, parent: 'services' },
    { key: 'reminders', label: 'Pengingat', icon: Bell, parent: 'calendar' },
    { key: 'subscription', label: 'Paket Creator', icon: Layers },
    { key: 'reference', label: 'Akun referensi Excel', icon: Users },
  ],
};

// Flat list for route title lookup and backward compatibility; Dashboard is #1. Includes hidden screens.
export const productNavigation: Record<Product, NavItem[]> = {
  hq: [...productNavigationGroups.hq.flatMap((group) => group.items), ...productHiddenScreens.hq],
  creator: [
    ...productNavigationGroups.creator.flatMap((group) => group.items),
    ...productHiddenScreens.creator,
  ],
};

/** Menu key that should look active for a screen (itself, or its parent when it is a hidden screen). */
export const menuKeyFor = (product: Product, screen: string) =>
  productHiddenScreens[product].find((item) => item.key === screen)?.parent ?? screen;
