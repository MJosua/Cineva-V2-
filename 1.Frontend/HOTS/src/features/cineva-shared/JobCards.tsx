import { useState } from 'react';
import { CalendarDays, ArrowUpRight, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { money, jobDate, jobStage, nextJob, paymentLabel, statusLabels, type Job } from './model';
import { NextStepCard } from './NextStepCard';
import { useWorkspace } from './WorkspaceContext';
import { JobEditor } from './JobEditor';
import { PageActions } from './PageActions';
import { focusAction } from './focus';
import { cn } from '@/lib/utils';

export function JobCards({
  onSelect,
  archived = false,
  onlyDate,
  compact = false,
  standalone = false,
  showAdd = true,
}: {
  onSelect: (job: Job) => void;
  archived?: boolean;
  onlyDate?: string;
  compact?: boolean;
  /** Layar sendiri (bukan bagian dashboard/kalender): judul halaman sudah ada, CTA naik ke baris judul (L3/L6). */
  standalone?: boolean;
  /** false bila layar induk sudah punya tombol "Tambah job" sendiri (mis. kartu tanggal di kalender). */
  showAdd?: boolean;
}) {
  const { data } = useWorkspace();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [create, setCreate] = useState(false);

  if (!data) return null;

  const rows = data.jobs.filter(
    (j) =>
      j.archived === archived &&
      (!onlyDate || j.scheduledAt.startsWith(onlyDate)) &&
      (status === 'all' || j.status === status) &&
      `${j.title} ${j.brief} ${data.clients.find((c) => c.id === j.clientId)?.name}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const noun = data.product === 'hq' ? 'project' : 'kolaborasi';
  const inScope = data.jobs.filter((j) => j.archived === archived);
  const activeCount = data.jobs.filter((j) => !j.archived && j.status !== 'done').length;
  // F4/F5: di halaman daftar sendiri, titik fokusnya adalah job yang paling perlu dikerjakan.
  const next = standalone && !archived ? nextJob(data.jobs) : undefined;
  const addIsFocus = standalone && !next;
  const when = (value: string) =>
    jobDate(value).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' });

  return (
    <section className="space-y-4" aria-label="Daftar project dan kolaborasi">
      {standalone &&
        (archived ? (
          <NextStepCard
            testId="archive-summary"
            eyebrow="Arsip"
            title={inScope.length ? `${inScope.length} ${noun} selesai` : `Belum ada ${noun} selesai`}
            detail={
              inScope.length
                ? `Total fee ${money(inScope.reduce((sum, j) => sum + j.fee, 0))} · diterima ${money(inScope.reduce((sum, j) => sum + j.paid, 0))}`
                : 'Job yang selesai dan diarsipkan akan muncul di sini.'
            }
          />
        ) : next ? (
          <NextStepCard
            testId="jobs-next-step"
            eyebrow={`Langkah berikutnya · ${activeCount} ${noun} aktif`}
            title={next.title}
            detail={`${data.clients.find((c) => c.id === next.clientId)?.name ?? ''} · ${when(next.scheduledAt)} WIB · ${next.platform}`}
            progress={{
              done: jobStage[next.status],
              total: 3,
              label: `Tahap ${jobStage[next.status]} dari 3 · ${statusLabels[next.status]}`,
            }}
            action={
              <Button className={`min-h-11 ${focusAction}`} onClick={() => onSelect(next)}>
                {next.status === 'wait_pay' ? 'Catat pembayaran' : 'Buka detail'}
              </Button>
            }
          />
        ) : (
          <NextStepCard
            eyebrow="Langkah berikutnya"
            title={`Belum ada ${noun} aktif`}
            detail="Tambah job untuk mulai menyusun jadwal dan pembayaran."
          />
        ))}
      <div className={cn('flex flex-wrap items-center justify-between gap-3', standalone && 'contents')}>
        <h2 className={cn('text-lg font-semibold', standalone && 'sr-only')}>
          {archived
            ? 'Arsip selesai'
            : data.product === 'hq'
              ? 'Daftar project'
              : 'Kolaborasi kamu'}{' '}
          <span className="text-muted-foreground">{rows.length}</span>
        </h2>
        {!archived &&
          showAdd &&
          (() => {
            const add = (
              // F1: "Tambah job" jadi fokus hanya bila tidak ada job aktif yang lebih mendesak.
              <Button
                variant={addIsFocus ? 'default' : 'outline'}
                className={cn(standalone && 'min-h-11 sm:min-h-9', addIsFocus && focusAction)}
                onClick={() => setCreate(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Tambah job
              </Button>
            );
            return standalone ? <PageActions>{add}</PageActions> : add;
          })()}
      </div>

      {/* Pencarian/filter tanpa isi hanya menambah kebisingan (F4). */}
      {inScope.length > 0 && (
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          aria-label="Cari project atau brand"
          placeholder="Cari brand, project atau brief..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full lg:max-w-md"
        />
        <Tabs value={status} onValueChange={setStatus}>
          <TabsList className="flex h-auto flex-wrap justify-start">
            <TabsTrigger value="all">Semua</TabsTrigger>
            {Object.entries(statusLabels).map(([value, label]) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      )}

      <div
        className={`grid gap-4 ${
          compact ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
        }`}
      >
        {rows.map((job) => (
          <Card key={job.id} data-testid="job-card" data-cineva-surface="job" className="min-w-0">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {data.clients.find((c) => c.id === job.clientId)?.name}
                    </p>
                    <h3 className="mt-1 break-words text-lg font-semibold">{job.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{job.brief}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 whitespace-nowrap">
                    {job.type}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="h-4 w-4 shrink-0" />
                  <span>
                    {when(job.scheduledAt)} WIB
                  </span>
                  <span>· {job.platform}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{money(job.fee)}</p>
                    {job.barter > 0 && (
                      <p className="text-xs text-muted-foreground">Barter {money(job.barter)}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline" className="whitespace-nowrap">
                      {statusLabels[job.status]}
                    </Badge>
                    <Badge variant="secondary" className="whitespace-nowrap">
                      {paymentLabel(job)}
                    </Badge>
                  </div>
                </div>
                <Button variant="outline" className="w-full" onClick={() => onSelect(job)}>
                  Buka detail
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!rows.length && !(standalone && !inScope.length) && (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Tidak ada job yang cocok. Ubah pencarian atau tambah job baru.
          </CardContent>
        </Card>
      )}
      {create && <JobEditor open onClose={() => setCreate(false)} />}
    </section>
  );
}
