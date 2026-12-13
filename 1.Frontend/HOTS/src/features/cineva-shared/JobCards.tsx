import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { money, jobDate, jobStage, nextJob, statusLabels, type Job } from './model';
import { NextStepCard } from './NextStepCard';
import { JobTodayCard, JobWalletCard } from './JobVisualCards';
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
        {/* L2: segmented control satu baris di desktop (tidak terbungkus 2 baris di 1440). */}
        <Tabs value={status} onValueChange={setStatus} className="lg:shrink-0">
          <TabsList className="flex h-auto flex-wrap justify-start lg:flex-nowrap">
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

      {/* Keputusan 13 Des: Today = daftar utama (job aktif), Wallet = daftar sekunder (selesai, arsip, kalender). */}
      {(() => {
        const clientName = (job: Job) => data.clients.find((c) => c.id === job.clientId)?.name ?? '';
        const wallet = archived || compact ? rows : rows.filter((job) => job.status === 'done');
        const today = archived || compact ? [] : rows.filter((job) => job.status !== 'done');
        return (
          <>
            {today.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" data-testid="job-list-today">
                {today.map((job) => (
                  <JobTodayCard key={job.id} job={job} clientName={clientName(job)} onSelect={onSelect} />
                ))}
              </div>
            )}
            {wallet.length > 0 && (
              <div className="space-y-3">
                {today.length > 0 && (
                  <h3 className="text-base font-semibold">
                    Selesai <span className="text-muted-foreground">{wallet.length}</span>
                  </h3>
                )}
                <div
                  className={cn(
                    'grid grid-cols-1 gap-3',
                    compact ? 'md:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3'
                  )}
                  data-testid="job-list-wallet"
                >
                  {wallet.map((job) => (
                    <JobWalletCard key={job.id} job={job} clientName={clientName(job)} onSelect={onSelect} />
                  ))}
                </div>
              </div>
            )}
          </>
        );
      })()}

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
