import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Sparkles,
  Layers,
  CalendarDays,
  ChartNoAxesCombined,
  Palette,
  Link2,
  Download,
  Check,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { focusAction } from '../cineva-shared/focus';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { HotsForm } from '../cineva-shared/HotsForm';
import { renderSlide, filterTemplates, createDocument, templates, type ContentDocument, type Slide } from '@hots/content-kit';
import { createStudioPreview } from './preview';
import { svgUrl, exportSlides } from './export';
import { importRaster } from './images';
import { BrandPanel, AccountsPanel, AnalyticsPanel, CalendarPanel } from './Views';
import type { StudioPort, ContentState } from './types';
import './studio.css';

const createSchema = {
  title: 'Dokumen baru',
  fields: [
    { name: 'title', label: 'Judul konten', type: 'text', required: true },
    { name: 'count', label: 'Jumlah slide', type: 'select', required: true, options: [1, 3, 5].map(value => ({ value: String(value), label: `${value} slide` })) },
    { name: 'format', label: 'Format', type: 'select', required: true, options: [{ value: '4:5', label: '4:5 Feed' }, { value: '9:16', label: '9:16 Portrait' }] },
    { name: 'language', label: 'Bahasa', type: 'select', required: true, options: [{ value: 'id', label: 'Indonesia' }, { value: 'ms', label: 'Melayu' }, { value: 'en', label: 'English' }] },
  ],
};

const tabs = [
  ['editor', 'Studio', Layers],
  ['calendar', 'Jadwal', CalendarDays],
  ['analytics', 'Analitik', ChartNoAxesCombined],
  ['brand', 'Brand kit', Palette],
  ['accounts', 'Akun sosial', Link2],
] as const;

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  in_review: 'Menunggu QC',
  revision_requested: 'Perlu revisi',
  approved: 'Disetujui',
};

const errorLabels: Record<string, string> = {
  REVISION_CONFLICT: 'Konten berubah di sesi lain. Muat ulang sebelum menyimpan.',
  APPROVAL_REQUIRED: 'Konten harus disetujui QC sebelum dijadwalkan.',
  PREVIEW_LINK_REQUIRES_SERVER: 'Pembacaan link memerlukan backend. Gunakan teks untuk mencoba preview.',
  AI_PROVIDER_NOT_CONFIGURED: 'Provider AI belum dikonfigurasi di server.',
  CONTENT_STUDIO_NOT_CONFIGURED: 'Backend Content Studio belum diaktifkan.',
  FORMAT_NOT_SUPPORTED: 'Format ini belum tersedia untuk akun yang dipilih.',
  CONTENT_FORBIDDEN: 'Akses Anda tidak mencakup tindakan ini.',
  APPROVAL_FORBIDDEN: 'Persetujuan QC hanya tersedia untuk reviewer.',
  REVISION_ALREADY_SCHEDULED: 'Versi ini sudah dijadwalkan untuk akun tersebut.',
  TIKTOK_WATERMARK_UNSUPPORTED: 'Matikan watermark aplikasi sebelum mengirim ke TikTok.',
  QUOTA_EXCEEDED: 'Kuota workspace tidak mencukupi.',
  TEXT_OVERFLOW: 'Teks terlalu panjang untuk layout ini. Ringkas isi slide.',
  OAUTH_NOT_CONFIGURED: 'Koneksi OAuth provider belum dikonfigurasi.',
};

export function StudioPreview({ actor }: { actor: { id: string; product: string } }) {
  const { id, product } = actor;
  const port = useMemo(() => createStudioPreview({ id, product }), [id, product]);
  return <ContentStudio key={id} port={port} canApprove={product === 'hq'} />;
}

export function ContentStudio({ port, canApprove = false, initialDocumentId }: { port: StudioPort; canApprove?: boolean; initialDocumentId?: string }) {
  const [state, setState] = useState<ContentState | null>(null);
  const [tab, setTab] = useState('editor');
  const [selected, setSelected] = useState<string | null>(initialDocumentId ?? null);
  const [working, setWorking] = useState<ContentDocument | null>(null);
  const [dirty, setDirty] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [creating, setCreating] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [kind, setKind] = useState('text');
  const [source, setSource] = useState('');
  const [model, setModel] = useState('');
  const [reviewNote, setReviewNote] = useState('');

  useEffect(() => {
    let active = true;
    port.read().then(s => { if (active) setState(s); }).catch(e => { if (active) setError(errorLabels[e.code ?? e.message] ?? e.message); });
    return () => { active = false; };
  }, [port]);

  const switchTab = (nextTab: string) => {
    setTab(nextTab);
    setNotice('');
    setError('');
  };

  async function run(task: () => Promise<unknown>, message = 'Perubahan tersimpan.') {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await task();
      const next = await port.read();
      setState(previous => ({
        ...next,
        documents: next.documents.map(d => previous?.documents.find(old => old.id === d.id && old.revision === d.revision) ?? d),
      }));
      setNotice(message);
    } catch (e) {
      const failure = e as { code?: string; message: string };
      setError(errorLabels[failure.code ?? failure.message] ?? failure.message);
    } finally {
      setBusy(false);
    }
  }

  const saved = state?.documents.find(d => d.id === selected);
  useEffect(() => {
    setWorking(saved ? structuredClone(saved) : null);
    setDirty(false);
    setSlideIndex(0);
  }, [saved]);

  const patch = (input: Partial<ContentDocument>) => {
    if (working) {
      setWorking({ ...working, ...input });
      setDirty(true);
    }
  };
  const slidePatch = (input: Partial<Slide>) => {
    if (working) patch({ slides: working.slides.map((slide, i) => (i === slideIndex ? { ...slide, ...input } : slide)) });
  };
  const current = working?.slides[slideIndex];
  const preview = useMemo(() => {
    if (!working) return '';
    try { return renderSlide(working, slideIndex); } catch { return ''; }
  }, [working, slideIndex]);

  const saveCurrent = () => run(async () => {
    if (saved && working) await port.command('document.edit', { id: saved.id, expectedRevision: saved.revision, patch: working });
  });

  async function create(values: Record<string, unknown>) {
    await run(async () => {
      const d = await port.command<ContentDocument>('document.create', {
        title: String(values.title),
        count: Number(values.count),
        format: values.format,
        language: values.language,
        templateId: state?.settings.defaultTemplate ?? 'editorial',
      });
      setSelected(d.id);
      setCreating(false);
    });
  }

  const exportCurrent = () => run(async () => {
    if (!saved) return;
    const manifest = await port.render({ id: saved.id, revision: saved.revision });
    await exportSlides(manifest, [saved.caption, saved.hashtags].join('\n\n'));
  }, 'ZIP berisi PNG tiap slide dan caption telah diunduh.');

  const review = (action: string) => run(async () => {
    if (saved) await port.command('document.review', { id: saved.id, expectedRevision: saved.revision, action, note: reviewNote });
  });

  const isReviewer = canApprove || Boolean(state?.permissions?.includes('content.approve'));

  return (
    <section className="cineva-studio space-y-5" aria-label="Cineva Content Studio">
      {(() => {
        // F4/F5: hero = langkah berikutnya dari data (bukan slogan). Peninjau melihat antrean tinjauan lebih dulu.
        const docs = state?.documents ?? [];
        const review = docs.find(d => d.status === 'in_review');
        const draftDoc = docs.find(d => d.status === 'draft');
        const target = isReviewer ? review ?? draftDoc : draftDoc;
        const waiting = isReviewer ? 0 : docs.filter(d => d.status === 'in_review').length;
        const verb = target?.status === 'in_review' ? 'Tinjau' : 'Lanjutkan';
        const openDoc = (id: string) => {
          if (dirty) {
            setError('Simpan perubahan sebelum berpindah konten.');
            return;
          }
          switchTab('editor');
          setSelected(id);
        };
        return (
          <div className="studio-hero" data-testid="studio-next-step">
            <div className="min-w-0">
              <p className="studio-eyebrow">LANGKAH BERIKUTNYA · CONTENT STUDIO</p>
              <h2>
                {!state
                  ? 'Memuat konten…'
                  : target
                    ? `${verb}: ${target.title}`
                    : waiting
                      ? `${waiting} konten menunggu persetujuan.`
                      : docs.length
                        ? 'Semua konten sudah disetujui.'
                        : 'Mulai konten pertama.'}
              </h2>
              <p>
                {target
                  ? `${statusLabels[target.status]} · ${target.slides.length} slide · ${docs.length} konten di riwayat`
                  : 'Pilih satu dari 8 template awal, lalu rapikan bersama tim.'}
              </p>
            </div>
            <div className="studio-hero-actions">
              {target && (
                <Button className={focusAction} onClick={() => openDoc(target.id)}>
                  {verb} sekarang
                </Button>
              )}
              <Button
                variant={target ? 'ghost' : 'default'}
                className={target ? 'studio-hero-secondary' : focusAction}
                onClick={() => setCreating(true)}
                disabled={busy || !state}
              >
                <Plus size={16} /> Konten baru
              </Button>
            </div>
          </div>
        );
      })()}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <Badge variant="outline">{port.mode === 'preview' ? 'Preview lokal · tanpa posting nyata' : 'Workspace server · akses terverifikasi'}</Badge>
        {state && (
          <span className="text-muted-foreground">
            {state.documents.length} konten · AI {state.usage.generation}/{state.plan.generation} · Ekspor {state.usage.render}/{state.plan.render} · Publikasi {state.usage.publish}/{state.plan.publish}
          </span>
        )}
      </div>

      {port.mode === 'preview' && (
        <p className="text-sm text-muted-foreground">
          Mode pratinjau lokal: penyusunan konten, akun, penjadwalan, dan analitik bersifat simulasi dan tidak mengirim posting ke media sosial.
        </p>
      )}

      <nav className="studio-tabs" aria-label="Navigasi Content Studio">
        {tabs.map(([key, label, Icon]) => (
          <Button key={key} aria-pressed={tab === key} variant={tab === key ? 'default' : 'ghost'} onClick={() => switchTab(key)}>
            <Icon size={16} />
            {label}
          </Button>
        ))}
      </nav>

      {error && <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      {!state && !error && <p role="status">Memuat Content Studio…</p>}

      {state && tab === 'editor' && (
        <div className="studio-workbench">
          <aside className="studio-library">
            <div className="flex items-center justify-between">
              <h3>Riwayat konten</h3>
              <Badge variant="secondary">{state.documents.length}</Badge>
            </div>
            <div className="mt-4 space-y-2">
              {state.documents.map(d => (
                <button
                  type="button"
                  key={d.id}
                  className={`studio-document ${selected === d.id ? 'selected' : ''}`}
                  onClick={() => {
                    if (dirty) {
                      setError('Simpan perubahan sebelum berpindah konten.');
                      return;
                    }
                    setNotice('');
                    setSelected(d.id);
                  }}
                >
                  <span className="font-medium">{d.title}</span>
                  <span className="text-xs text-muted-foreground">{statusLabels[d.status]} · {d.slides.length} slide · r{d.revision}</span>
                </button>
              ))}
              {!state.documents.length && <p className="text-sm text-muted-foreground">Mulai dengan ide, brief atau cerita brand Anda.</p>}
            </div>
          </aside>

          {!working && (
            <div className="studio-empty">
              <Layers size={36} />
              <h3>Ruang untuk cerita berikutnya</h3>
              {/* F5: satu CTA per empty state — aksinya sudah ada di hero ("Konten baru"). */}
              <p>Pilih konten dari Riwayat, atau mulai dari tombol Konten baru di atas.</p>
            </div>
          )}

          {working && (
            <div className="space-y-5 min-w-0 w-full max-w-full">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{statusLabels[saved?.status ?? 'draft']}</Badge>
                  <span className="text-xs text-muted-foreground">r{saved?.revision}{dirty ? ' · perubahan belum disimpan' : ''}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" disabled={busy || !dirty} onClick={saveCurrent}><Save size={15} /> Simpan</Button>
                  <Button variant="outline" disabled={busy || dirty} onClick={exportCurrent}><Download size={15} /> Ekspor PNG</Button>
                  {dirty && <span className="text-xs text-muted-foreground">Simpan perubahan terlebih dahulu</span>}
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-[minmax(280px,420px)_minmax(0,1fr)] lg:items-start">
                <div className="studio-canvas lg:sticky lg:top-4">
                  <img src={svgUrl(preview)} alt={`Pratinjau slide ${slideIndex + 1}`} className="w-full" />
                  {!preview && <p role="alert" className="p-3 text-sm text-destructive">Teks tidak muat. Ringkas isi slide.</p>}
                </div>

                <div className="space-y-4 min-w-0 w-full max-w-full">
                  <label className="studio-label">
                    Judul dokumen
                    <Input className="min-w-0 w-full max-w-full" value={working.title} maxLength={100} onChange={e => patch({ title: e.target.value })} />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="studio-label">
                      Format
                      <select aria-label="Format konten" value={working.format} onChange={e => patch({ format: e.target.value as ContentDocument['format'] })}>
                        <option>4:5</option>
                        <option>9:16</option>
                      </select>
                    </label>
                    <label className="studio-label">
                      Bahasa
                      <select aria-label="Bahasa konten" value={working.language} onChange={e => patch({ language: e.target.value as ContentDocument['language'] })}>
                        <option value="id">Indonesia</option>
                        <option value="ms">Melayu</option>
                        <option value="en">English</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Button variant="outline" className="w-full min-w-0" onClick={() => setGallery(true)}>
                      <Palette size={15} /> Template · {templates.find(t => t.id === working.templateId)?.name}
                    </Button>
                    <Button variant="outline" className="w-full min-w-0" onClick={() => patch({ brand: structuredClone(state.brand) })}>
                      Terapkan Brand Kit tersimpan
                    </Button>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {working.slides.map((s, i) => (
                      <Button key={s.id} size="sm" aria-pressed={i === slideIndex} variant={i === slideIndex ? 'default' : 'outline'} aria-label={`Pilih slide ${i + 1}`} onClick={() => setSlideIndex(i)}>
                        {i + 1}
                      </Button>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={working.slides.length >= 10}
                      aria-label="Tambah slide"
                      onClick={() => {
                        patch({ slides: [...working.slides, { id: crypto.randomUUID(), title: 'Bagian baru', body: '' }] });
                        setSlideIndex(working.slides.length);
                      }}
                    >
                      <Plus size={14} />
                    </Button>
                  </div>

                  {current && (
                    <>
                      <label className="studio-label">
                        Judul slide
                        <Input className="min-w-0 w-full max-w-full" aria-label="Judul slide" value={current.title} maxLength={95} onChange={e => slidePatch({ title: e.target.value })} />
                      </label>
                      <label className="studio-label">
                        Isi slide
                        <Textarea className="min-w-0 w-full max-w-full" aria-label="Isi slide" rows={5} maxLength={420} value={current.body} onChange={e => slidePatch({ body: e.target.value })} />
                      </label>
                      <label className="studio-label">
                        Foto slide
                        <Input
                          className="min-w-0 w-full max-w-full"
                          aria-label="Foto slide"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) void run(async () => slidePatch({ image: await importRaster(file) }), 'Foto siap. Simpan perubahan konten.');
                          }}
                        />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={slideIndex === 0}
                          aria-label="Geser slide ke kiri"
                          onClick={() => {
                            const slides = [...working.slides];
                            [slides[slideIndex - 1], slides[slideIndex]] = [slides[slideIndex], slides[slideIndex - 1]];
                            patch({ slides });
                            setSlideIndex(slideIndex - 1);
                          }}
                        >
                          <ArrowLeft size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={slideIndex === working.slides.length - 1}
                          aria-label="Geser slide ke kanan"
                          onClick={() => {
                            const slides = [...working.slides];
                            [slides[slideIndex + 1], slides[slideIndex]] = [slides[slideIndex], slides[slideIndex + 1]];
                            patch({ slides });
                            setSlideIndex(slideIndex + 1);
                          }}
                        >
                          <ArrowRight size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={working.slides.length === 1}
                          onClick={() => {
                            patch({ slides: working.slides.filter((_, i) => i !== slideIndex) });
                            setSlideIndex(Math.max(0, slideIndex - 1));
                          }}
                        >
                          <Trash2 size={14} /> Hapus slide
                        </Button>
                        {current.image && <Button size="sm" variant="ghost" onClick={() => slidePatch({ image: '' })}>Hapus foto</Button>}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="studio-label">
                  Caption
                  <Textarea className="min-w-0 w-full max-w-full" maxLength={2200} rows={4} value={working.caption} onChange={e => patch({ caption: e.target.value })} />
                </label>
                <label className="studio-label">
                  Hashtag
                  <Textarea className="min-w-0 w-full max-w-full" maxLength={400} rows={4} value={working.hashtags} onChange={e => patch({ hashtags: e.target.value })} />
                </label>
              </div>

              <div className="studio-panel space-y-3">
                <h3 className="flex items-center gap-2"><Sparkles size={17} /> {port.mode === 'preview' ? 'Susun teks menjadi slide' : 'Generate draft dengan AI'}</h3>
                <div className="flex gap-2 flex-wrap">
                  {[['link', 'Link'], ['text', 'Teks'], ['idea', 'Ide']].map(([value, label]) => (
                    <Button size="sm" key={value} aria-pressed={kind === value} variant={kind === value ? 'default' : 'outline'} onClick={() => setKind(value)}>{label}</Button>
                  ))}
                </div>
                <Textarea
                  className="min-w-0 w-full max-w-full"
                  aria-label="Sumber konten"
                  rows={3}
                  value={source}
                  maxLength={20000}
                  onChange={e => setSource(e.target.value)}
                  placeholder={kind === 'link' ? 'https://...' : 'Tulis brief atau tempel materi sumber.'}
                />
                {port.mode === 'server' && (
                  <Input className="min-w-0 w-full max-w-full" aria-label="Model AI" value={model} onChange={e => setModel(e.target.value)} placeholder="Model yang diizinkan server" />
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    disabled={busy || dirty || !source.trim()}
                    onClick={() => run(async () => {
                      if (saved) await port.generate({ documentId: saved.id, expectedRevision: saved.revision, kind, source, ...(model ? { model } : {}) });
                    }, port.mode === 'preview' ? 'Teks berhasil disusun menjadi slide.' : 'Draft AI siap diperiksa.')}
                  >
                    <Sparkles size={15} /> {port.mode === 'preview' ? 'Susun menjadi slide' : 'Generate draft'}
                  </Button>
                  {dirty && <span className="text-xs text-muted-foreground">Simpan perubahan terlebih dahulu</span>}
                </div>
              </div>

              <div className="studio-panel space-y-3">
                <h3>Review &amp; persetujuan</h3>
                <Textarea
                  className="min-w-0 w-full max-w-full"
                  aria-label="Catatan QC"
                  placeholder={isReviewer ? 'Catatan reviewer atau alasan revisi' : 'Catatan untuk tim QC'}
                  value={reviewNote}
                  maxLength={1000}
                  onChange={e => setReviewNote(e.target.value)}
                />
                <div className="flex flex-wrap items-center gap-2">
                  {dirty && (
                    <Button variant="outline" disabled={busy} onClick={saveCurrent}>
                      <Save size={15} /> Simpan
                    </Button>
                  )}
                  {['draft', 'revision_requested'].includes(saved?.status ?? '') && (
                    <Button disabled={busy || dirty} onClick={() => review('submit')}>Ajukan QC</Button>
                  )}
                  {saved?.status === 'in_review' && isReviewer && (
                    <>
                      <Button disabled={busy || dirty} onClick={() => review('approve')}><Check size={15} /> Setujui QC</Button>
                      <Button variant="outline" disabled={busy || dirty || !reviewNote.trim()} onClick={() => review('revise')}>Minta revisi</Button>
                    </>
                  )}
                  {saved?.status === 'approved' && (
                    <Button onClick={() => switchTab('calendar')}>Pilih akun &amp; jadwalkan</Button>
                  )}
                  {dirty && <span className="text-xs text-muted-foreground">Simpan perubahan terlebih dahulu</span>}
                </div>
                <details className="text-sm">
                  <summary>Riwayat versi ({saved?.history.length})</summary>
                  <ul className="mt-2 space-y-1">
                    {saved?.history.map((h, i) => (
                      <li key={i}>{h.action} · {new Date(h.at).toLocaleString('id-ID')}{h.note ? ` · ${h.note}` : ''}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>
          )}
        </div>
      )}

      {state && tab === 'calendar' && <CalendarPanel state={state} port={port} run={run} busy={busy} />}
      {state && tab === 'analytics' && <AnalyticsPanel state={state} port={port} run={run} busy={busy} />}
      {state && tab === 'brand' && <BrandPanel state={state} port={port} run={run} busy={busy} />}
      {state && tab === 'accounts' && <AccountsPanel state={state} port={port} run={run} busy={busy} />}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>Konten baru</DialogTitle></DialogHeader>
          <HotsForm schema={createSchema} initialValues={{ title: 'Cerita brand hari ini', count: '3', format: '4:5', language: 'id' }} onSubmit={create} submitLabel="Buat dokumen" />
        </DialogContent>
      </Dialog>

      <Dialog open={gallery} onOpenChange={setGallery}>
        <DialogContent className="cineva-studio max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Pilih template</DialogTitle></DialogHeader>
          <Input placeholder="Cari template" aria-label="Cari template" value={query} onChange={e => setQuery(e.target.value)} />
          <div className="flex gap-2 flex-wrap">
            {['Semua', 'Berita', 'Bersih', 'Tegas', 'Gelap', 'Sosial', 'Favorit'].map(c => (
              <Button key={c} size="sm" aria-pressed={category === c} variant={category === c ? 'default' : 'outline'} onClick={() => setCategory(c)}>{c}</Button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {filterTemplates({ query, category: category === 'Favorit' ? 'Semua' : category })
              .filter(t => category !== 'Favorit' || state?.settings.favoriteTemplates.includes(t.id))
              .map(t => {
                const thumb = createDocument({ id: 'template-preview', title: 'Cerita dimulai dari sini', count: 1, templateId: t.id, brand: state?.brand });
                return (
                  <div key={t.id} className="space-y-2">
                    <button className="studio-template" aria-label={t.name} onClick={() => { patch({ templateId: t.id }); setGallery(false); }}>
                      <img src={svgUrl(renderSlide(thumb, 0))} alt={t.name} />
                      <span>{t.name}</span>
                    </button>
                    <div className="flex justify-between gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Favorit ${t.name}`}
                        onClick={() => run(() => port.command('settings.save', {
                          defaultTemplate: state!.settings.defaultTemplate,
                          favoriteTemplates: state!.settings.favoriteTemplates.includes(t.id)
                            ? state!.settings.favoriteTemplates.filter(x => x !== t.id)
                            : [...state!.settings.favoriteTemplates, t.id],
                        }))}
                      >
                        {state?.settings.favoriteTemplates.includes(t.id) ? '★' : '☆'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => run(() => port.command('settings.save', { defaultTemplate: t.id, favoriteTemplates: state!.settings.favoriteTemplates }))}
                      >
                        {state?.settings.defaultTemplate === t.id ? 'Default' : 'Jadikan default'}
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
