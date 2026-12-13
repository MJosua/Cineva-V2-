import { useState } from 'react';
import { albumProps, tierPalettes } from '../cineva-shared/jobPalette';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type Tier = 'basic' | 'pro' | 'ultra';
type ProductKey = 'capexa' | 'cinpact';

interface PlanTier {
  tier: Tier;
  label: string;
  subtitle: string;
  price: number;
  highlight?: string;
  features: string[];
}

interface ProductPlan {
  id: ProductKey;
  name: string;
  tagline: string;
  tiers: PlanTier[];
}

export const plans: ProductPlan[] = [
  {
    id: 'capexa',
    name: 'CAPEXA',
    tagline: 'Alat hitung estimasi produksi dan manajemen budget',
    tiers: [
      {
        tier: 'basic',
        label: 'Basic',
        subtitle: 'Pengalaman awal untuk kebutuhan estimasi harian',
        price: 50000,
        features: [
          'Perhitungan budget dasar',
          'Template estimasi standar',
          'Ringkasan biaya crew & gear',
        ],
      },
      {
        tier: 'pro',
        label: 'Pro',
        subtitle: 'Untuk tim produksi dengan revisi & perbandingan RAB',
        price: 150000,
        highlight: 'Populer',
        features: [
          'Semua fitur Basic',
          'Banyak format estimasi',
          'Versi revisi & perbandingan antar versi',
          'Lampiran RAB (pratinjau dalam aplikasi)',
        ],
      },
      {
        tier: 'ultra',
        label: 'Ultra',
        subtitle: 'Skala agensi dengan multi-workspace & approval prioritas',
        price: 300000,
        features: [
          'Semua fitur Pro',
          'Multi-brand & multi-project tanpa batas',
          'Template RAB kustom per klien',
          'Dukungan onboarding tim oleh Cineva',
        ],
      },
    ],
  },
  {
    id: 'cinpact',
    name: 'CIN-PACT',
    tagline: 'Alat eksekusi campaign KOL dan penilaian performa',
    tiers: [
      {
        tier: 'basic',
        label: 'Basic',
        subtitle: 'Pencarian kreator & kurasi profil ringkas',
        price: 20000,
        features: [
          'Cari dan filter Creator',
          'Tier dan grade Creator',
          'Profil ringkas kreator',
        ],
      },
      {
        tier: 'pro',
        label: 'Pro',
        subtitle: 'Assessment performa & sinkronisasi akun otomatis',
        price: 50000,
        highlight: 'Populer',
        features: [
          'Semua fitur Basic',
          'Assessment 10 post (mean, median, kewajaran angka)',
          'Sinkron akun otomatis & riwayat performa',
          'Unduh laporan berwatermark dengan approval Tim',
        ],
      },
      {
        tier: 'ultra',
        label: 'Ultra',
        subtitle: 'Pelaporan brand & analitik campaign lintas periode',
        price: 125000,
        features: [
          'Semua fitur Pro',
          'Laporan assessment eksekutif untuk brand',
          'Pemantauan multi-batch & multi-platform',
          'Dukungan operasional campaign prioritas',
        ],
      },
    ],
  },
];

const rupiah = (value: number) => `Rp${value.toLocaleString('id-ID')}`;

export function PlansMock() {
  const [product, setProduct] = useState<ProductKey>('capexa');
  const activePlan = plans.find(p => p.id === product) ?? plans[0];

  return (
    <section className="space-y-5 min-w-0" data-testid="plans-mock" aria-label="Paket Basic, Pro, dan Ultra">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Paket layanan Cineva</h2>
          <p className="text-sm text-muted-foreground">
            Perbandingan tier Basic, Pro, dan Ultra untuk {activePlan.name} — {activePlan.tagline.toLowerCase()}.
          </p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Pilih produk">
          {plans.map(item => (
            <Button
              key={item.id}
              variant={product === item.id ? 'default' : 'outline'}
              aria-pressed={product === item.id}
              onClick={() => setProduct(item.id)}
            >
              {item.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        {activePlan.tiers.map(tierItem => (
          <Card
            key={tierItem.tier}
            data-testid={`plan-${activePlan.id}-${tierItem.tier}`}
            {...albumProps(tierItem.label, { label: '', palette: tierPalettes[tierItem.tier] })}
            // F4 (Von Restorff): hanya tier unggulan yang menonjol — garis emas + harga lebih besar.
            data-highlight={tierItem.highlight ? 'true' : undefined}
            className={`flex flex-col justify-between min-w-0 ${tierItem.highlight ? 'border-[hsl(var(--cineva-focus))] border-t-4' : ''}`}
          >
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{tierItem.label}</CardTitle>
                {tierItem.highlight && <Badge variant="secondary">{tierItem.highlight}</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{tierItem.subtitle}</p>
              <p className={`pt-1 font-semibold tabular-nums ${tierItem.highlight ? 'text-3xl' : 'text-xl text-muted-foreground'}`}>
                {rupiah(tierItem.price)}
                <span className="text-xs font-normal text-muted-foreground"> / bulan</span>
              </p>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-2 text-sm">
                {tierItem.features.map(feature => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden className="text-primary">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-md border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        <p>
          Paket Basic dirancang untuk pengalaman awal; fitur Pro aktif selama project berlangsung dengan masa coba 1 minggu. Kode referral memberikan tambahan gratis 1 bulan. Aktivasi dan penagihan dilayani oleh tim Cineva melalui Lark atau WhatsApp.
        </p>
      </div>
    </section>
  );
}
