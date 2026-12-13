import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useWorkspace } from '../cineva-shared/WorkspaceContext';
import { JobEditor } from '../cineva-shared/JobEditor';
import { focusAction } from '../cineva-shared/focus';
import { NextStepCard } from '../cineva-shared/NextStepCard';
import { albumProps, initialsOf, tierPalettes } from '../cineva-shared/jobPalette';
import { SummaryCards } from '../cineva-shared/SummaryCards';
import { draftFromPrompt } from '../cineva-shared/assistant';
import { referenceClock, money, paymentLabel, jobDate, jobStage, statusLabels, type Job, type JobDraft } from '../cineva-shared/model';

export const creatorReferenceClock = referenceClock;

export function PaymentsView({ onSelect }: { onSelect: (job: Job) => void }) {
  const { data } = useWorkspace();
  if (!data) return null;
  // Opsi A (Album): kartu job di menu ini ikut palet thumbnail/client yang sama dengan kartu Today/Wallet.
  const jobAlbum = (job: Job) => {
    const name = data.clients.find((c) => c.id === job.clientId)?.name ?? '';
    return albumProps(name, { palette: job.palette, image: job.thumbnail, label: initialsOf(name) });
  };

  // F5: langkah berikutnya = job aktif dengan sisa cash terbesar.
  const owed = data.jobs
    .filter((job) => !job.archived && job.fee > job.paid)
    .sort((a, b) => b.fee - b.paid - (a.fee - a.paid));
  const next = owed[0];

  return (
    <section className="space-y-4">
      {next ? (
        <NextStepCard
          testId="payments-next-step"
          eyebrow={`Langkah berikutnya · ${owed.length} job belum lunas`}
          title={`Catat pembayaran ${next.title}`}
          detail={`Sisa ${money(next.fee - next.paid)} dari fee ${money(next.fee)}`}
          progress={{
            done: next.paid,
            total: next.fee,
            label: `${money(next.paid)} dari ${money(next.fee)} sudah diterima`,
          }}
          action={
            <Button className={`min-h-11 ${focusAction}`} onClick={() => onSelect(next)}>
              Catat pembayaran
            </Button>
          }
        />
      ) : (
        <NextStepCard eyebrow="Pembayaran" title="Semua fee cash sudah lunas" detail="Tidak ada sisa pembayaran yang perlu dicatat." />
      )}
      <SummaryCards jobs={data.jobs} />
      <div>
        <h2 className="text-base font-semibold">Pembayaran cash &amp; barter</h2>
        <p className="text-sm text-muted-foreground">
          Catat penerimaan melalui detail job. Pembayaran tidak otomatis menyelesaikan workflow.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.jobs.map((job) => (
          <Card key={job.id} className="min-w-0" {...jobAlbum(job)}>
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{job.title}</h3>
                  <Badge variant="secondary" className="shrink-0 whitespace-nowrap">
                    {paymentLabel(job)}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Fee {money(job.fee)} · Diterima {money(job.paid)}
                </p>
                <p className="mt-1 text-sm">
                  Sisa {money(job.fee - job.paid)} · Barter {money(job.barter)}
                </p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => onSelect(job)}>
                Rincian pembayaran
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export const upcomingJobs = (jobs: Job[]) =>
  jobs
    .filter((j) => !j.archived && j.status !== 'done' && jobDate(j.scheduledAt) >= creatorReferenceClock)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));

export const formatWib = (value: string) =>
  jobDate(value).toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

/**
 * 3C V8 (personalitas Creator): sapaan sesuai waktu Jakarta. Creator Space adalah "ruang milik kreator",
 * jadi dashboard dibuka dengan sapaan, bukan judul admin. `hour` = jam 0–23 WIB.
 */
export function greetingFor(hour: number): string {
  // Konvensi lisan Indonesia: pagi s.d. 10.59, siang 11–14.59, sore 15–17.59, malam sisanya.
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function CreatorGreeting({ name }: { name?: string }) {
  const hour = Number(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', hour: 'numeric', hourCycle: 'h23' })
  );
  return (
    <p className="text-lg font-semibold tracking-tight sm:text-xl" data-testid="creator-greeting">
      {greetingFor(hour)}
      {name ? `, ${name}` : ''}.
    </p>
  );
}

/** F4/F5: kartu utama dashboard Creator = jadwal berikutnya + tahap job (goal gradient). */
export function NextScheduleCard({ onSelect }: { onSelect: (job: Job) => void }) {
  const { data } = useWorkspace();
  const { pathname } = useLocation();
  if (!data) return null;

  const upcoming = upcomingJobs(data.jobs);
  const next = upcoming[0];
  const sibling = (screen: string) => {
    const segments = pathname.replace(/\/+$/, '').split('/');
    segments[segments.length - 1] = screen;
    return segments.join('/') || `/${screen}`;
  };
  const reminders = (
    <Link
      to={sibling('reminders')}
      className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      Semua pengingat ({upcoming.length})
    </Link>
  );

  if (!next) {
    return (
      <NextStepCard
        eyebrow="Jadwal berikutnya"
        title="Belum ada jadwal mendatang"
        detail="Tambahkan kolaborasi baru agar jadwal dan pengingat muncul di sini."
        action={
          <Button asChild className={`min-h-11 ${focusAction}`}>
            <Link to={sibling('jobs')}>Buka Kolaborasi</Link>
          </Button>
        }
      />
    );
  }

  const step = jobStage[next.status];
  return (
    <NextStepCard
      testId="next-schedule"
      eyebrow="Jadwal berikutnya"
      title={next.title}
      detail={
        <span className="inline-flex flex-wrap items-center gap-x-2">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
          {formatWib(next.scheduledAt)} WIB · {next.platform}
        </span>
      }
      progress={{ done: step, total: 3, label: `Tahap ${step} dari 3 · ${statusLabels[next.status]}` }}
      action={
        <Button className={`min-h-11 ${focusAction}`} onClick={() => onSelect(next)}>
          Buka detail
        </Button>
      }
      secondary={reminders}
    />
  );
}

export function RemindersView({ onSelect }: { onSelect: (job: Job) => void }) {
  const { data } = useWorkspace();
  if (!data) return null;
  // Opsi A (Album): kartu job di menu ini ikut palet thumbnail/client yang sama dengan kartu Today/Wallet.
  const jobAlbum = (job: Job) => {
    const name = data.clients.find((c) => c.id === job.clientId)?.name ?? '';
    return albumProps(name, { palette: job.palette, image: job.thumbnail, label: initialsOf(name) });
  };

  const upcoming = upcomingJobs(data.jobs);
  const next = upcoming[0];

  return (
    <section className="space-y-4">
      {/* F4/F5: titik fokus = pengingat terdekat (judul "Pengingat jadwal" mengulang judul halaman, L6). */}
      <NextStepCard
        testId="reminders-next-step"
        eyebrow={`Pengingat terdekat · ${upcoming.length} jadwal mendatang`}
        title={next ? next.title : 'Tidak ada jadwal mendatang'}
        detail={
          next
            ? `${formatWib(next.scheduledAt)} WIB · ${next.platform} · referensi 7 Des 2026, 08.00 WIB`
            : 'Referensi tanggal: 7 Desember 2026, 08.00 WIB.'
        }
        action={
          next && (
            <Button className={`min-h-11 ${focusAction}`} onClick={() => onSelect(next)}>
              Lihat job
            </Button>
          )
        }
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {upcoming.slice(1).map((job) => (
          <Card key={job.id} className="min-w-0" {...jobAlbum(job)}>
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div>
                <p className="flex items-center gap-2 font-medium">
                  <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
                  <span className="break-words">{job.title}</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {formatWib(job.scheduledAt)} WIB · {job.platform}
                </p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => onSelect(job)}>
                Lihat job
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {!upcoming.length && (
        <Card>
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            Tidak ada jadwal mendatang untuk periode ini.
          </CardContent>
        </Card>
      )}
    </section>
  );
}

export function SubscriptionView() {
  const { data, mutate, busy } = useWorkspace();
  if (!data) return null;
  const activeJobs = data.jobs.filter((job) => !job.archived && job.status !== 'done').length;
  const starter = data.plan !== 'pro';

  return (
    <section className="space-y-4">
      {/* F4/F5: titik fokus = paket aktif + kuota job; satu aksi = naik ke Pro bila masih Starter. */}
      <NextStepCard
        testId="plan-next-step"
        eyebrow="Paket aktif"
        title={starter ? `Starter · ${activeJobs} dari 3 job aktif` : `Creator Pro · ${activeJobs} job aktif`}
        detail={
          starter
            ? 'Naik ke Creator Pro bila butuh lebih dari 3 job berjalan bersamaan.'
            : 'Job aktif tanpa batas untuk kolaborasi yang berjalan bersamaan.'
        }
        progress={starter ? { done: Math.min(activeJobs, 3), total: 3, label: `Kuota Starter terpakai ${Math.min(activeJobs, 3)} dari 3` } : undefined}
        action={
          starter && (
            <Button
              className={`min-h-11 ${focusAction}`}
              disabled={busy}
              onClick={() => void mutate((current) => ({ ...current, plan: 'pro' }))}
            >
              Upgrade ke Creator Pro
            </Button>
          )
        }
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(['starter', 'pro'] as const).map((plan) => (
          <Card
            key={plan}
            className="min-w-0"
            {...albumProps(plan, { label: '', palette: tierPalettes[plan] })}
          >
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{plan === 'pro' ? 'Creator Pro' : 'Starter'}</CardTitle>
                <Badge variant={data.plan === plan ? 'default' : 'outline'}>
                  {data.plan === plan ? 'Paket aktif' : 'Tersedia'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {plan === 'pro'
                  ? 'Job aktif tanpa batas untuk kreator dengan banyak kolaborasi berjalan.'
                  : 'Maksimal 3 job aktif (Berjalan / Menunggu bayar) dalam satu waktu.'}
              </p>
              <div>
                <Button
                  disabled={busy || data.plan === plan}
                  // F1: aksi fokus sudah di kartu paket aktif; tombol perbandingan tetap sekunder.
                  variant="outline"
                  onClick={() => void mutate((current) => ({ ...current, plan }))}
                >
                  {data.plan === plan
                    ? 'Sedang digunakan'
                    : `Aktifkan ${plan === 'pro' ? 'Creator Pro' : 'Starter'}`}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function AssistantView() {
  const { data } = useWorkspace();
  const [prompt, setPrompt] = useState('');
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  if (!data) return null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <Card className="min-w-0">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* F4: judul kartu = langkah yang harus dilakukan (judul halaman sudah "Cineva Assistant", L6). */}
            <CardTitle className="flex items-center gap-2 text-2xl sm:text-3xl">
              <Sparkles className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              Ceritakan pekerjaanmu
            </CardTitle>
            <Badge variant="secondary">Asisten Draft Jadwal</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Ubah kalimat singkat menjadi draft jadwal terstruktur. Periksa kembali sebelum menyimpan.
            &ldquo;Besok&rdquo; mengacu pada 7 Desember 2026.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPrompt('Shoot di Navi Cafe besok jam 10 fee 300rb')}
            >
              Contoh jadwal shoot
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPrompt('Reels Luma Studio 2026-12-18 jam 14 fee 500rb')}
            >
              Contoh tanggal spesifik
            </Button>
          </div>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              setDraft(null);
              try {
                setDraft(draftFromPrompt(prompt, data, creatorReferenceClock));
              } catch (failure) {
                setError((failure as Error).message);
              }
            }}
          >
            <label htmlFor="assistant-prompt" className="sr-only">
              Ceritakan pekerjaanmu
            </label>
            <Textarea
              id="assistant-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Shoot di Navi Cafe besok jam 10 fee 300rb"
              maxLength={2000}
              required
            />
            <Button type="submit" variant={draft ? 'outline' : 'default'} className={draft ? undefined : focusAction}>
              Siapkan draft jadwal
            </Button>
          </form>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-base">Hasil draft</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {draft ? (
            <div className="space-y-3 rounded-md border border-border p-4" aria-live="polite">
              <h3 className="text-xl font-semibold">{draft.title}</h3>
              <p className="text-sm text-muted-foreground">
                {draft.scheduledAt.replace('T', ' ')} WIB · {money(draft.fee)}
              </p>
              <Button className={`w-full ${focusAction}`} onClick={() => setOpen(true)}>
                Periksa &amp; buat job
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Tulis detail singkat client, tanggal/jam, dan fee di formulir sebelah untuk menyusun
              draft job otomatis.
            </p>
          )}
        </CardContent>
      </Card>

      {open && draft && <JobEditor open draft={draft} onClose={() => setOpen(false)} />}
    </div>
  );
}
