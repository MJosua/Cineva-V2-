import type { CSSProperties } from 'react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { money, paymentLabel, statusLabels, jobDate, type Job } from './model';
import { initialsOf, paletteFor, paletteStyle } from './jobPalette';

/**
 * Kartu job bergaya Apple (keputusan pengguna 13 Des 2026): thumbnail = palet kartu.
 * - Today  (App Store "Today"): daftar UTAMA, untuk job aktif yang perlu perhatian.
 * - Wallet (Apple Wallet pass): daftar SEKUNDER yang ringkas, untuk job selesai/arsip/kalender.
 * Seluruh kartu dapat diklik lewat satu tombol overlay bernama "Buka detail" (dipakai juga oleh tes E2E).
 */
interface CardProps {
  job: Job;
  clientName: string;
  onSelect: (job: Job) => void;
}

const when = (value: string) =>
  jobDate(value).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' });

function Artwork({ job, clientName, className }: { job: Job; clientName: string; className: string }) {
  if (job.thumbnail) return <img src={job.thumbnail} alt="" className={className} loading="lazy" />;
  // Fallback: pola dari palet client, supaya job tanpa gambar tetap punya identitas warna.
  return (
    <div className={`cv-job-art ${className}`} aria-hidden="true">
      <span>{initialsOf(clientName)}</span>
    </div>
  );
}

function OpenOverlay({ job, onSelect }: { job: Job; onSelect: (job: Job) => void }) {
  return (
    <button type="button" className="cv-job-open" onClick={() => onSelect(job)}>
      <span className="sr-only">Buka detail</span>
    </button>
  );
}

export function JobTodayCard({ job, clientName, onSelect }: CardProps) {
  const style = paletteStyle(paletteFor(job, clientName)) as CSSProperties;
  return (
    <article data-testid="job-card" data-cineva-surface="job-today" className="cv-today group" style={style}>
      <Artwork job={job} clientName={clientName} className="cv-today-art" />
      <div className="cv-today-top">
        <span className="cv-chip">{clientName}</span>
        <span className="cv-chip">{job.type}</span>
      </div>
      <div className="cv-glass cv-today-panel">
        <h3 className="break-words text-lg font-semibold leading-snug">{job.title}</h3>
        <p className="flex items-center gap-1.5 text-sm opacity-85">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
          {when(job.scheduledAt)} WIB · {job.platform}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="whitespace-nowrap text-lg font-semibold tabular-nums">{money(job.fee)}</span>
          <span className="flex flex-wrap gap-1.5">
            <span className="cv-chip">{statusLabels[job.status]}</span>
            <span className="cv-chip">{paymentLabel(job)}</span>
          </span>
        </div>
        <span className="flex items-center gap-1 text-sm font-medium opacity-90" aria-hidden="true">
          Buka detail <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
      <OpenOverlay job={job} onSelect={onSelect} />
    </article>
  );
}

export function JobWalletCard({ job, clientName, onSelect }: CardProps) {
  const style = paletteStyle(paletteFor(job, clientName)) as CSSProperties;
  return (
    <article data-testid="job-card" data-cineva-surface="job-wallet" className="cv-wallet group" style={style}>
      <Artwork job={job} clientName={clientName} className="cv-wallet-art" />
      <div className="min-w-0">
        <p className="truncate text-xs opacity-80">{clientName}</p>
        <h3 className="break-words text-base font-semibold leading-snug">{job.title}</h3>
        <p className="text-xs opacity-80">{when(job.scheduledAt)} WIB</p>
      </div>
      <div className="cv-wallet-foot">
        <span className="whitespace-nowrap font-semibold tabular-nums">{money(job.fee)}</span>
        <span className="flex flex-wrap justify-end gap-1.5">
          <span className="cv-chip">{statusLabels[job.status]}</span>
          <span className="cv-chip">{paymentLabel(job)}</span>
        </span>
      </div>
      <OpenOverlay job={job} onSelect={onSelect} />
    </article>
  );
}
