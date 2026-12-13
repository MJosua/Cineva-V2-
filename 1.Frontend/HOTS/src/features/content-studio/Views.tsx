import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { analytics, insightSummary, providers, renderSlide, type PublishTarget } from '@hots/content-kit';
import { svgUrl } from './export';
import { importRaster } from './images';
import { TikTokOptions, type TikTokConsent } from './TikTokOptions';
import type { ContentState, StudioPort } from './types';

type Props = {
  state: ContentState;
  port: StudioPort;
  run: (task: () => Promise<unknown>, message?: string) => Promise<void>;
  busy: boolean;
};

const dateWIB = (at: string) => new Date(at).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
const today = () => dateWIB(new Date().toISOString());
const formatTime = (at: string) => new Date(at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' });
const isoLocal = (value: string) => new Date(`${value}:00+07:00`).toISOString();

const statusName: Record<string, string> = {
  scheduled: 'Terjadwal',
  queued: 'Antrean',
  publishing: 'Mengirim',
  published: 'Terbit',
  failed: 'Gagal',
  unknown: 'Perlu rekonsiliasi',
  cancelled: 'Dibatalkan',
};

const platformLabels: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  threads: 'Threads',
  tiktok: 'TikTok',
};

const formatPlatform = (provider: string) =>
  platformLabels[provider.toLowerCase()] ?? (provider ? provider[0].toUpperCase() + provider.slice(1) : provider);

export function BrandPanel({ state, port, run, busy }: Props) {
  const [brand, setBrand] = useState(() => structuredClone(state.brand));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="studio-panel space-y-4">
        <h3>Identitas di setiap slide</h3>
        <label className="studio-label">
          Nama brand
          <Input className="min-w-0 w-full max-w-full" value={brand.name} maxLength={70} onChange={e => setBrand({ ...brand, name: e.target.value })} />
        </label>
        <label className="studio-label">
          Handle / watermark
          <Input className="min-w-0 w-full max-w-full" value={brand.handle} maxLength={60} onChange={e => setBrand({ ...brand, handle: e.target.value })} />
        </label>
        <label className="studio-label">
          Tagline / ajakan
          <Textarea className="min-w-0 w-full max-w-full" value={brand.tagline} maxLength={120} onChange={e => setBrand({ ...brand, tagline: e.target.value })} />
        </label>
        <label className="studio-label">
          Warna brand
          <Input className="min-w-0 w-full max-w-full" type="color" value={brand.color} onChange={e => setBrand({ ...brand, color: e.target.value })} />
        </label>
        <label className="studio-label">
          Logo PNG / JPEG / WebP
          <Input
            className="min-w-0 w-full max-w-full"
            aria-label="Logo brand"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={e => {
              const file = e.target.files?.[0];
              if (file) void run(async () => setBrand({ ...brand, logo: await importRaster(file, true) }), 'Logo siap. Simpan Brand Kit.');
            }}
          />
        </label>
        {brand.logo && (
          <div className="flex items-center gap-3">
            <img src={brand.logo} className="h-14 w-14 object-contain" alt="Logo brand" />
            <Button variant="ghost" onClick={() => setBrand({ ...brand, logo: '' })}>Hapus logo</Button>
          </div>
        )}
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={brand.watermark} disabled={!state.plan.removeWatermark} onChange={e => setBrand({ ...brand, watermark: e.target.checked })} />
          Tampilkan watermark aplikasi
        </label>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={brand.closing} onChange={e => setBrand({ ...brand, closing: e.target.checked })} />
          Tambahkan slide penutup
        </label>
        <Button disabled={busy} onClick={() => run(() => port.command('brand.save', { brand }), 'Brand Kit tersimpan untuk dokumen baru.')}>
          Simpan Brand Kit
        </Button>
      </div>

      <div className="studio-panel space-y-3">
        <h3>Pratinjau identitas</h3>
        <div className="rounded-xl p-8 min-h-64 flex flex-col justify-between" style={{ background: '#1c252e', color: '#fff', borderBottom: `6px solid ${brand.color}` }}>
          <span className="text-sm text-white/60">Isi slide</span>
          <div>
            {brand.logo && <img src={brand.logo} className="mb-4 h-16 max-w-32 object-contain" alt="Logo pada footer" />}
            <p className="text-2xl font-semibold">{brand.name}</p>
            <p className="mt-2 text-sm">{brand.handle}</p>
            <p className="mt-3 text-sm text-white/70">{brand.tagline}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Dokumen lama menyimpan snapshot Brand Kit. Mengganti identitas tidak mengubah konten yang sudah disetujui.
        </p>
      </div>
    </div>
  );
}

export function AccountsPanel({ state, port, run, busy }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h3>Akun media sosial</h3>
        {port.finish && new URLSearchParams(window.location.search).has('code') && (
          <Button variant="outline" disabled={busy} onClick={() => run(() => port.finish!(), 'Akun berhasil dihubungkan.')}>
            Selesaikan koneksi OAuth
          </Button>
        )}
        <p className="mt-2 text-sm text-muted-foreground">
          {port.mode === 'preview'
            ? 'Aktifkan akun simulasi untuk mencoba kalender publikasi tanpa menghubungkan akun asli.'
            : 'Hubungkan akun melalui OAuth provider. Token disimpan oleh backend dan tidak ditampilkan di browser.'}
        </p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {providers.map(provider => {
          const accounts = state.accounts.filter(a => a.provider === provider && a.active);
          return (
            <div key={provider} className="studio-panel space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3>{formatPlatform(provider)}</h3>
                <Badge variant="secondary">{accounts.length} akun</Badge>
              </div>
              {accounts.map(a => (
                <div key={a.id} className="space-y-1.5 border-t border-border pt-3">
                  <p className="text-sm font-medium break-words">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.formats.join(' / ')}</p>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => port.command('account.disconnect', { accountId: a.id }))}>
                    Putuskan akun
                  </Button>
                </div>
              ))}
              <Button
                className="w-full"
                variant="outline"
                disabled={busy}
                onClick={() => run(() => port.begin(provider), port.mode === 'preview' ? 'Akun simulasi diaktifkan.' : 'Membuka persetujuan provider…')}
              >
                {port.mode === 'preview' ? 'Aktifkan akun simulasi' : 'Hubungkan akun'}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TargetCard({ target, state, port, run, busy }: Props & { target: PublishTarget }) {
  const [newTime, setNewTime] = useState('');
  const doc = state.documents.find(d => d.id === target.documentId);
  let image = '';
  try { if (doc) image = svgUrl(renderSlide(doc, 0)); } catch { /* Error is already visible in editor. */ }

  return (
    <article className="studio-target" aria-label={`Posting ${target.title}`}>
      {image && <img src={image} alt="Thumbnail konten" />}
      <div className="space-y-2 p-3">
        <p className="font-medium text-sm">{target.title}</p>
        <p className="text-xs text-muted-foreground">{formatTime(target.scheduledAt)} WIB · r{target.revision}</p>
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline">{formatPlatform(target.provider)}</Badge>
          <Badge variant={target.status === 'failed' ? 'destructive' : 'secondary'}>{statusName[target.status] ?? target.status}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{state.accounts.find(a => a.id === target.accountId)?.name}</p>
        {target.error && <p className="text-xs text-destructive break-words">{target.error}</p>}
        {target.url && <a className="text-xs underline" href={target.url} target="_blank" rel="noreferrer">Buka posting</a>}
        {['scheduled', 'queued'].includes(target.status) && (
          <details className="text-xs">
            <summary>Ubah jadwal / batalkan</summary>
            <div className="mt-2 space-y-2">
              <Input aria-label={`Jadwal baru ${target.id}`} type="datetime-local" value={newTime} onChange={e => setNewTime(e.target.value)} />
              <Button size="sm" variant="outline" disabled={busy || !newTime} onClick={() => run(() => port.command('publish.reschedule', { targetId: target.id, scheduledAt: isoLocal(newTime) }))}>
                Ubah jadwal
              </Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => port.command('publish.cancel', { targetId: target.id }))}>
                Batalkan
              </Button>
            </div>
          </details>
        )}
        {target.status === 'unknown' && port.reconcile && (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => port.reconcile!(target.id))}>Rekonsiliasi</Button>
        )}
      </div>
    </article>
  );
}

export function CalendarPanel(props: Props) {
  const { state, port, run, busy } = props;
  const [view, setView] = useState('week');
  const [anchor, setAnchor] = useState(today());
  const [documentId, setDocumentId] = useState('');
  const [when, setWhen] = useState('');
  const [destinations, setDestinations] = useState<Record<string, string>>({});
  const [provider, setProvider] = useState('all');
  const [accountId, setAccountId] = useState('all');
  const [status, setStatus] = useState('all');
  const [tiktok, setTikTok] = useState<Record<string, TikTokConsent>>({});

  const accounts = state.accounts.filter(a => a.active);
  const approved = state.documents.filter(d => d.status === 'approved');
  const selected = approved.find(d => d.id === documentId);
  const targets = state.targets.filter(t =>
    (provider === 'all' || t.provider === provider) &&
    (accountId === 'all' || t.accountId === accountId) &&
    (status === 'all' || t.status === status),
  );

  const days = useMemo(() => {
    const date = new Date(`${anchor}T00:00:00Z`);
    if (!Number.isFinite(+date)) return [];
    if (view === 'month') date.setUTCDate(1);
    else date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    const count = view === 'month' ? new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate() : 7;
    return Array.from({ length: count }, (_, i) => {
      const d = new Date(date);
      d.setUTCDate(d.getUTCDate() + i);
      return d.toISOString().slice(0, 10);
    });
  }, [anchor, view]);

  async function schedule(now: boolean) {
    if (!selected) return;
    await run(() => port.command('publish.schedule', {
      id: selected.id,
      expectedRevision: selected.revision,
      scheduledAt: now ? new Date().toISOString() : isoLocal(when),
      targets: Object.entries(destinations).filter(([, format]) => format).map(([accId, format]) => ({
        accountId: accId,
        format,
        ...(tiktok[accId] ? { audio: tiktok[accId].audio, options: tiktok[accId] } : {}),
      })),
    }), 'Publikasi masuk antrean. Status terlihat per akun.');
  }

  return (
    <div className="space-y-5">
      <div className="studio-panel space-y-4">
        <h3>Posting &amp; jadwalkan</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="studio-label">
            Konten disetujui
            <select aria-label="Konten disetujui" value={documentId} onChange={e => setDocumentId(e.target.value)}>
              <option value="">Pilih konten…</option>
              {approved.map(d => <option value={d.id} key={d.id}>{d.title} · r{d.revision}</option>)}
            </select>
          </label>
          <label className="studio-label">
            Tanggal &amp; jam (WIB)
            <Input className="min-w-0 w-full max-w-full" aria-label="Waktu publikasi WIB" type="datetime-local" value={when} onChange={e => setWhen(e.target.value)} />
          </label>
        </div>

        {!approved.length && <p className="text-sm text-muted-foreground">Ajukan dan setujui QC dokumen terlebih dahulu.</p>}

        <div className="flex gap-3 flex-wrap">
          {accounts.map(a => (
            <label key={a.id} className="studio-destination">
              <span className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={Boolean(destinations[a.id])}
                  onChange={e => setDestinations({
                    ...destinations,
                    [a.id]: e.target.checked ? (a.formats.includes('carousel') ? 'carousel' : a.formats[0]) : '',
                  })}
                />
                {a.name}
              </span>
              {destinations[a.id] && (
                <select aria-label={`Format ${a.name}`} value={destinations[a.id]} onChange={e => setDestinations({ ...destinations, [a.id]: e.target.value })}>
                  {a.formats.map(f => <option key={f}>{f}</option>)}
                </select>
              )}
            </label>
          ))}
        </div>

        {port.mode === 'server' && accounts.filter(a => a.provider === 'tiktok' && destinations[a.id]).map(a => (
          <TikTokOptions
            key={a.id}
            account={a}
            port={port}
            value={tiktok[a.id] ?? { privacy: '', creatorConsent: false, paidPartnership: false, ownBrand: false, audio: false }}
            onChange={value => setTikTok({ ...tiktok, [a.id]: value })}
            run={run}
          />
        ))}

        {!accounts.length && <p className="text-sm text-muted-foreground">Hubungkan akun di tab Akun sosial.</p>}

        <div className="flex flex-wrap gap-2">
          <Button disabled={busy || !selected || !Object.values(destinations).some(Boolean)} onClick={() => schedule(true)}>Kirim sekarang</Button>
          <Button variant="outline" disabled={busy || !selected || !when || !Object.values(destinations).some(Boolean)} onClick={() => schedule(false)}>Jadwalkan</Button>
          {port.tick && (
            <Button variant="outline" disabled={busy} onClick={() => run(() => port.tick!(), 'Antrean simulasi diproses. Tidak ada publikasi ke media sosial.')}>
              Proses antrean simulasi
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 items-end">
        <label className="studio-label">
          Tanggal
          <Input type="date" value={anchor} onChange={e => setAnchor(e.target.value)} />
        </label>
        <div className="flex gap-1">
          {[['week', 'Minggu'], ['month', 'Bulan'], ['list', 'Daftar']].map(([v, l]) => (
            <Button key={v} size="sm" aria-pressed={view === v} variant={view === v ? 'default' : 'outline'} onClick={() => setView(v)}>{l}</Button>
          ))}
        </div>
        <label className="studio-label">
          Platform
          <select value={provider} onChange={e => setProvider(e.target.value)}>
            <option value="all">Semua platform</option>
            {providers.map(p => <option key={p} value={p}>{formatPlatform(p)}</option>)}
          </select>
        </label>
        <label className="studio-label">
          Akun
          <select value={accountId} onChange={e => setAccountId(e.target.value)}>
            <option value="all">Semua akun</option>
            {state.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <label className="studio-label">
          Status
          <select value={status} onChange={e => setStatus(e.target.value)}>
            <option value="all">Semua status</option>
            {Object.entries(statusName).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>

      {view === 'list' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...targets].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).map(t => <TargetCard key={t.id} target={t} {...props} />)}
        </div>
      ) : (
        <div className="studio-calendar-scroll">
          <div className="studio-calendar">
            {days.map(day => (
              <div key={day} className={`studio-day ${day === today() ? 'today' : ''}`}>
                <p className="font-medium text-xs mb-3">
                  {new Date(`${day}T00:00:00Z`).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}
                </p>
                <div className="space-y-3">
                  {targets.filter(t => dateWIB(t.scheduledAt) === day).map(t => <TargetCard key={t.id} target={t} {...props} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {!targets.length && <p className="text-sm text-muted-foreground">Belum ada posting pada filter ini.</p>}
    </div>
  );
}

export function AnalyticsPanel({ state, port, run, busy }: Props) {
  const [aiInsight, setAiInsight] = useState('');
  const [days, setDays] = useState('30');
  const [provider, setProvider] = useState('all');
  const [accountId, setAccountId] = useState('all');

  const end = new Date();
  const start = new Date(+end - Number(days) * 86400000);
  const result = analytics(state.targets, state.snapshots, { from: start.toISOString(), to: end.toISOString(), provider, accountId });
  const insight = insightSummary(result);

  const graph = [...new Set(result.rows.map(t => dateWIB(t.publishedAt!)))].sort().map(day => {
    const rows = result.rows.filter(t => dateWIB(t.publishedAt!) === day);
    return {
      day,
      views: rows.every(t => t.metrics?.views !== null && t.metrics?.views !== undefined)
        ? rows.reduce((s, t) => s + t.metrics!.views!, 0)
        : null,
    };
  });

  const metric = (value: number | null | undefined) => (value == null ? 'Belum tersedia' : value.toLocaleString('id-ID'));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <select aria-label="Periode analitik" value={days} onChange={e => setDays(e.target.value)}>
            {[7, 30, 90].map(d => <option key={d} value={d}>{d} hari</option>)}
          </select>
          <select aria-label="Platform analitik" value={provider} onChange={e => setProvider(e.target.value)}>
            <option value="all">Semua platform</option>
            {providers.map(p => <option key={p} value={p}>{formatPlatform(p)}</option>)}
          </select>
          <select aria-label="Akun analitik" value={accountId} onChange={e => setAccountId(e.target.value)}>
            <option value="all">Semua akun</option>
            {state.accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <Button variant="outline" disabled={busy} onClick={() => run(() => port.sync(), 'Sinkronisasi selesai. Metrik yang tidak didukung tetap belum tersedia.')}>
          Perbarui data
        </Button>
      </div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          ['Tayangan', metric(result.metrics.views)],
          ['Engagement / views', result.engagement === null ? 'Belum tersedia' : `${(result.engagement * 100).toFixed(1)}%`],
          ['Posting', String(result.posts)],
          ['Sudah terukur', `${result.measured} / ${result.posts}`],
        ].map(([label, value]) => (
          <div key={label} className="studio-panel">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="studio-panel">
          <h3>Tayangan menurut tanggal posting</h3>
          {graph.length > 0 ? (
            <div className="h-64 mt-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={graph}>
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar isAnimationActive={false} dataKey="views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-8 text-sm text-muted-foreground">Belum ada posting terukur pada periode ini.</p>
          )}
        </div>

        <div className="studio-panel space-y-4">
          <h3>Insight berbasis data</h3>
          {port.insight && (
            <Button
              variant="outline"
              disabled={busy || result.measured < 3}
              onClick={() => run(async () => {
                const r = await port.insight!({ from: start.toISOString(), to: end.toISOString(), provider, accountId });
                setAiInsight(r.text);
              }, 'Insight AI siap. Periksa bukti dan konteksnya.')}
            >
              Analisis dengan AI
            </Button>
          )}
          {aiInsight && <p className="text-sm">{aiInsight}</p>}
          <p className="text-sm leading-relaxed">{insight.text}</p>
          <p className="text-xs text-muted-foreground">
            Sampel: {insight.sample} post · {days} hari. Ringkasan observasi berdasarkan data historis.
          </p>
          <h3>Template paling efektif</h3>
          {result.templates.map(t => (
            <div key={t.templateId} className="flex justify-between gap-3 text-sm">
              <span>{t.templateId} · {t.posts} post</span>
              <span>{t.engagement === null ? 'Belum tersedia' : `${(t.engagement * 100).toFixed(1)}%`}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="studio-panel overflow-x-auto">
        <h3>Konten terbaik</h3>
        <table className="w-full mt-4 text-sm">
          <thead>
            <tr>
              <th>Konten</th>
              <th>Platform</th>
              <th>Views</th>
              <th>ER / views</th>
              <th>Refresh</th>
            </tr>
          </thead>
          <tbody>
            {[...result.rows]
              .sort((a, b) => (b.metrics?.views ?? -1) - (a.metrics?.views ?? -1))
              .map(t => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{formatPlatform(t.provider)}</td>
                  <td>{metric(t.metrics?.views)}</td>
                  <td>{t.engagement === null ? 'Belum tersedia' : `${(t.engagement * 100).toFixed(1)}%`}</td>
                  <td>{t.capturedAt ? formatTime(t.capturedAt) : 'Belum diambil'}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Metrik memakai snapshot lifetime terakhir per post, difilter berdasarkan tanggal publikasi. ER = (likes + comments + shares + saves + reposts) / views. Followers akun belum diatribusikan ke konten. Nilai yang tidak didukung tidak dianggap nol.
      </p>
    </div>
  );
}
