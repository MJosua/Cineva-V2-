import type { StageDate, StageReopen } from './stages';
import { stageWindowState } from './stages';

/**
 * Tampilan Gantt kalender tahap, meniru pola HOTS project management (`components/assignment/TaskGantt.tsx`):
 * tiap tahap satu baris, batang memanjang dari tanggal mulai sampai tanggal akhir, garis hari ini.
 * Vendor-only dan murni tampilan: TaskGantt HOTS terikat API assignment, jadi tidak dipakai langsung.
 */
const dayMs = 86_400_000;
const toDay = (date: string) => Date.parse(date + 'T00:00:00Z') / dayMs;
const label = (date: string) => new Date(date + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function StageGantt({ calendar, today, reopens }: { calendar: StageDate[]; today: string; reopens?: StageReopen[] }) {
  if (!calendar.length) return null;
  const first = toDay(calendar[0].start), last = toDay(calendar.at(-1)!.end), span = last - first + 1;
  const pctNum = (day: number) => ((day - first) / span) * 100;
  const pct = (day: number) => `${pctNum(day)}%`;
  const ticks = Array.from({ length: span }, (_, i) => i).filter(i => i % 7 === 0);
  const now = toDay(today);
  return <div className="w-full min-w-0 max-w-full" data-testid="stage-gantt">
    <div className="w-full max-w-full overflow-x-auto pb-1">
    <div className="min-w-[660px] space-y-1.5 pr-4 text-xs">
      <div className="relative ml-48 h-6 border-b border-border text-muted-foreground">
        {ticks.map((i, idx) => {
          const leftVal = pctNum(first + i);
          const alignClass = idx === 0 ? 'translate-x-0' : leftVal > 88 ? '-translate-x-full' : '-translate-x-1/2';
          return <span key={i} className={`absolute top-0 whitespace-nowrap ${alignClass}`} style={{ left: `${leftVal}%` }}>{label(new Date((first + i) * dayMs).toISOString().slice(0, 10))}</span>;
        })}
      </div>
      {calendar.map(stage => {
        const state = stageWindowState(calendar, stage.key, today, reopens);
        const tone = state.open ? 'bg-primary text-primary-foreground' : state.why === 'closed' ? 'bg-muted-foreground/35 text-foreground' : 'bg-primary/25 text-foreground';
        const start = toDay(stage.start);
        const widthRatio = ((toDay(stage.end) - start + 1) / span) * 100;
        const rangeText = stage.start === stage.end ? label(stage.start) : `${label(stage.start)} – ${label(stage.end)}`;
        const showInsideLabel = widthRatio >= 18;
        return <div key={stage.key} className="flex items-center gap-2" data-testid={`gantt-row-${stage.key}`}>
          <div className="w-48 shrink-0 pr-1">
            <p className="truncate font-medium leading-tight" title={stage.label}>{stage.label}</p>
            <p className="whitespace-nowrap text-[11px] text-muted-foreground leading-tight">{rangeText}</p>
          </div>
          <div className="relative h-7 flex-1 rounded bg-muted/40">
            <div className={`absolute top-1 flex h-5 items-center min-w-0 max-w-full overflow-hidden rounded px-1 sm:px-1.5 whitespace-nowrap ${tone}`} style={{ left: pct(start), width: `${Math.max(widthRatio, 2)}%` }} title={`${stage.label}: ${stage.start} s/d ${stage.end}`}>
              {showInsideLabel ? <span className="truncate text-[11px] font-medium">{rangeText}</span> : null}
            </div>
            {now >= first && now <= last && <div className="absolute inset-y-0 w-px bg-destructive" style={{ left: pct(now + 0.5) }} aria-hidden/>}
          </div>
        </div>;
      })}
    </div>
    </div>
    <ul className="mt-1.5 flex max-w-full flex-wrap gap-x-3 gap-y-1 px-1 text-xs text-muted-foreground sm:ml-48 sm:px-0" aria-label="Legenda Gantt" data-testid="gantt-legend">
      <li className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 shrink-0 rounded-sm bg-primary" aria-hidden/>terbuka</li>
      <li className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 shrink-0 rounded-sm bg-primary/25" aria-hidden/>belum dibuka</li>
      <li className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 shrink-0 rounded-sm bg-muted-foreground/35" aria-hidden/>tertutup</li>
      <li className="flex items-center gap-1.5"><span className="inline-block h-3 w-px shrink-0 bg-destructive" aria-hidden/>hari ini</li>
    </ul>
  </div>;
}
