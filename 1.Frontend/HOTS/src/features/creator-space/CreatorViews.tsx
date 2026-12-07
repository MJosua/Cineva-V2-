import { useState } from 'react';
import { Sparkles, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useWorkspace } from '../cineva-shared/WorkspaceContext';
import { JobEditor } from '../cineva-shared/JobEditor';
import { draftFromPrompt } from '../cineva-shared/assistant';
import { money, paymentLabel, jobDate, type Job, type JobDraft } from '../cineva-shared/model';

const creatorReferenceClock = new Date('2026-12-07T08:00:00+07:00');

export function PaymentsView({ onSelect }: { onSelect: (job: Job) => void }) {
  const { data } = useWorkspace();
  if (!data) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Pembayaran cash &amp; barter</h2>
        <p className="text-sm text-muted-foreground">
          Catat penerimaan melalui detail job. Pembayaran tidak otomatis menyelesaikan workflow.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.jobs.map((job) => (
          <Card key={job.id} className="min-w-0">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{job.title}</h3>
                  <Badge variant="secondary" className="shrink-0">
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

export function RemindersView({ onSelect }: { onSelect: (job: Job) => void }) {
  const { data } = useWorkspace();
  if (!data) return null;

  const upcoming = data.jobs
    .filter((j) => !j.archived && j.status !== 'done' && jobDate(j.scheduledAt) >= creatorReferenceClock)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Pengingat jadwal</h2>
        <p className="text-sm text-muted-foreground">
          Referensi tanggal: 7 Desember 2026, 08.00 WIB. Pengingat jadwal tampil langsung di aplikasi.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {upcoming.map((job) => (
          <Card key={job.id} className="min-w-0">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div>
                <p className="flex items-center gap-2 font-medium">
                  <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
                  <span className="break-words">{job.title}</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {jobDate(job.scheduledAt).toLocaleString('id-ID', {
                    timeZone: 'Asia/Jakarta',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}{' '}
                  WIB · {job.platform}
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

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Paket Creator Space</h2>
        <p className="text-sm text-muted-foreground">
          Pilih paket yang sesuai dengan kebutuhan kolaborasi dan jadwal produksi kamu.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(['starter', 'pro'] as const).map((plan) => (
          <Card key={plan} className="min-w-0">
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
                  : 'Maksimal 3 job aktif (Running / Wait Pay) dalam satu waktu.'}
              </p>
              <div>
                <Button
                  disabled={busy || data.plan === plan}
                  variant={plan === 'pro' ? 'default' : 'outline'}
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
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Cineva Assistant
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
            <label htmlFor="assistant-prompt" className="block text-sm font-medium">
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
            <Button type="submit">Siapkan draft jadwal</Button>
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
              <h3 className="font-semibold">{draft.title}</h3>
              <p className="text-sm text-muted-foreground">
                {draft.scheduledAt.replace('T', ' ')} WIB · {money(draft.fee)}
              </p>
              <Button className="w-full" onClick={() => setOpen(true)}>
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
