/**
 * Thumbnail = palet kartu job (keputusan pengguna 13 Des 2026).
 * Satu warna "vivid" (hue + saturasi) diambil dari thumbnail dan disimpan di job, lalu semua warna kartu
 * diturunkan darinya. Job tanpa thumbnail memakai palet deterministik dari nama client (fallback).
 * View model saja; bukan skema DB fisik.
 */
import type { CSSProperties } from 'react';
export interface JobPalette {
  /** Hue 0–359. */
  h: number;
  /** Saturasi 0–1 (sudah dibatasi agar kartu tidak norak). */
  s: number;
  source: 'thumbnail' | 'client';
}

const MAX_SIDE = 480;
const MAX_INPUT_BYTES = 8 * 1024 * 1024;

/** Ambil warna paling jenuh yang cukup sering muncul; jatuh ke warna dominan bila gambar nyaris abu. */
export function extractPalette(image: CanvasImageSource): JobPalette {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { h: 30, s: 0.4, source: 'thumbnail' };
  ctx.drawImage(image, 0, 0, 32, 32);
  const data = ctx.getImageData(0, 0, 32, 32).data;
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bucket.n += 1;
    bucket.r += data[i];
    bucket.g += data[i + 1];
    bucket.b += data[i + 2];
    buckets.set(key, bucket);
  }
  const colors = [...buckets.values()].map((b) => ({ ...toHsl(b.r / b.n, b.g / b.n, b.b / b.n), n: b.n }));
  if (!colors.length) return { h: 30, s: 0.4, source: 'thumbnail' };
  const dominant = [...colors].sort((a, b) => b.n - a.n)[0];
  const vivid =
    colors.filter((c) => c.n > 6 && c.l > 0.2 && c.l < 0.8).sort((a, b) => b.s - a.s)[0] ?? dominant;
  return { h: Math.round(vivid.h), s: clamp(vivid.s, 0.12, 0.6), source: 'thumbnail' };
}

/** Palet tetap per client: client yang sama selalu berwarna sama, walau tanpa thumbnail. */
export function clientPalette(seed: string): JobPalette {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  // Hindari rentang hijau-kuning pucat yang bentrok dengan status "selesai"/emas CTA: lompat per 47°.
  return { h: (hash % 23) * 47 % 360, s: 0.42, source: 'client' };
}

export function paletteFor(job: { palette?: JobPalette }, clientName: string): JobPalette {
  return job.palette ?? clientPalette(clientName || 'cineva');
}

/** Variabel CSS kartu. Lightness dikunci agar teks putih di atas --p-deep selalu ≥ 4.5:1. */
export function paletteStyle({ h, s }: JobPalette): Record<string, string> {
  const hsl = (sat: number, l: number, a = 1) => `hsl(${h} ${Math.round(sat * 100)}% ${Math.round(l * 100)}% / ${a})`;
  return {
    // Mentah untuk CSS: nada terang/gelap kartu Album dihitung di adapter (ikut mode gelap tanpa JS).
    '--p-h': String(h),
    '--p-s': String(s),
    '--p-deep': hsl(s * 0.8, 0.2),
    '--p-vivid': hsl(s, 0.36),
    '--p-soft': hsl(s * 0.5, 0.9),
    '--p-on': hsl(Math.min(s, 0.3), 0.97),
    '--p-shadow': hsl(s, 0.22, 0.28),
  };
}

/** Kompres unggahan ke WebP ≤480px (hemat localStorage demo) dan hitung paletnya sekaligus. */
export async function prepareThumbnail(file: File): Promise<{ thumbnail: string; palette: JobPalette }> {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
  if (file.size > MAX_INPUT_BYTES) throw new Error('Gambar maksimal 8 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser tidak bisa memproses gambar.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const webp = canvas.toDataURL('image/webp', 0.8);
    const thumbnail = webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82);
    return { thumbnail, palette: extractPalette(canvas) };
  } finally {
    bitmap.close();
  }
}

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('') || 'C';

/**
 * Kartu "Album" (opsi A, keputusan 13 Des): kartu entitas (brand, campaign, pembayaran job, paket) mendapat pita
 * palet/thumbnail di atas dan badan bernuansa palet. Sebarkan ke elemen kartu: `<Card {...albumProps(nama)}>`.
 * Bentuk visual ada di adapter (`[data-cineva-album]`); kartu alat/form tidak memakai ini.
 */
export function albumProps(
  seed: string,
  options: { label?: string; palette?: JobPalette; image?: string; inset?: boolean } = {}
) {
  const style: Record<string, string> = paletteStyle(options.palette ?? clientPalette(seed || 'cineva'));
  if (options.image) style['--album-image'] = `url("${options.image}")`;
  return {
    'data-cineva-album': options.image ? 'image' : 'pattern',
    'data-album-label': options.label ?? initialsOf(seed),
    ...(options.inset ? { 'data-album-inset': '' } : {}),
    style: style as CSSProperties,
  };
}

/** Palet tetap untuk tingkatan paket Cineva (bukan client): keluarga espresso–emas. */
export const tierPalettes: Record<string, JobPalette> = {
  basic: { h: 30, s: 0.18, source: 'client' },
  starter: { h: 30, s: 0.18, source: 'client' },
  pro: { h: 36, s: 0.5, source: 'client' },
  ultra: { h: 24, s: 0.55, source: 'client' },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function toHsl(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
}
