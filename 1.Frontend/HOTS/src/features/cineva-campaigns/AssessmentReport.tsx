import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { buildAssessment, formatNumber, goalMetricLabels, goalStatusLabels, histogram, type CampaignGoal, type Descriptive, type EngagementBand, type GoalResult, type PostMetrics } from './assessment';

const ER_EDGES = [0, 3, 5, 10, 20, 50];
const statusMark: Record<GoalResult['status'], string> = { achieved: '✓', near: '≈', behind: '✗', unavailable: '–' };

/**
 * Laporan assessment untuk brand: tujuan campaign (tercapai atau tidak), statistik deskriptif, dan sebaran engagement.
 * Hanya memakai label kreator (alias). Status tidak bergantung pada warna: selalu ada teks dan simbol.
 */
export function AssessmentReport({ title, brand, objective, posts, goals, bands, preview = false }: {
  title: string; brand: string; objective: string; posts: PostMetrics[]; goals: CampaignGoal[]; bands?: EngagementBand[]; preview?: boolean;
}) {
  const report = useMemo(() => buildAssessment(posts, goals, bands), [posts, goals, bands]);
  const bins = useMemo(() => histogram(report.rows.map(row => row.er).filter((value): value is number => value !== null), ER_EDGES), [report.rows]);
  const perCreator = useMemo(() => report.rows.filter(row => row.er !== null).sort((a, b) => (b.er as number) - (a.er as number)), [report.rows]);
  const erGoal = goals.find(goal => goal.metric === 'avg_er');
  const byViews = useMemo(() => report.rows.filter(row => row.views !== null).sort((a, b) => (b.views as number) - (a.views as number)), [report.rows]);

  const goalGridClass =
    report.goals.length >= 4
      ? 'grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : report.goals.length === 3
        ? 'grid gap-3 grid-cols-1 sm:grid-cols-3'
        : 'grid gap-3 grid-cols-1 sm:grid-cols-2';

  return (
    <section aria-labelledby="assessment-title" className="space-y-6 min-w-0">
      <header className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Laporan assessment</p>
        <h2 id="assessment-title" className="mt-1 text-2xl font-semibold tracking-tight break-words">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground break-words">{brand} · Tujuan: {objective}</p>
        {preview && (
          <p role="note" className="mt-3 rounded-md border border-border bg-muted p-3 text-sm">
            Pratinjau laporan HQ menggunakan data contoh campaign.
          </p>
        )}
      </header>

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Pencapaian tujuan</h3>
        {goals.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada target. Tetapkan target terukur agar pencapaian dapat dinilai.</p>
        ) : (
          <ul className={goalGridClass}>
            {report.goals.map(result => <GoalCard key={result.goal.id} result={result} />)}
          </ul>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Ringkasan">
        <Stat label="Posting tayang" value={formatNumber(report.totals.postsLive, 0)} />
        <Stat label="Total views" value={formatNumber(report.totals.views, 0)} />
        <Stat label="Total interaksi" value={formatNumber(report.totals.interactions, 0)} />
        <Stat label="Kreator" value={formatNumber(report.totals.creators, 0)} />
      </dl>
      {report.unavailable.er > 0 && (
        <p role="status" className="text-sm text-muted-foreground">
          {report.unavailable.er} post belum punya data lengkap dan tidak dihitung dalam statistik ER.
        </p>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Statistik deskriptif</h3>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[34rem] text-sm">
            <caption className="sr-only">Statistik deskriptif views, interaksi, dan ER per post</caption>
            <thead className="bg-muted text-left">
              <tr>
                {['Ukuran', 'N', 'Rata-rata', 'Median', 'Simpangan baku', 'Min', 'Q1', 'Q3', 'Maks'].map(head => (
                  <th key={head} scope="col" className="px-3 py-2 font-medium">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <StatsRow label="Views" stats={report.views} digits={0} />
              <StatsRow label="Interaksi" stats={report.interactions} digits={0} />
              <StatsRow label="ER (views, poin %)" stats={report.er} digits={2} />
            </tbody>
          </table>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          ER = (like + komentar + share + save + repost) ÷ views × 100. Simpangan baku adalah simpangan sampel (n − 1); kuartil dengan interpolasi linear.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Sebaran ER per post"
          caption="Jumlah post pada tiap rentang ER (poin persentase)"
          table={bins.map(bin => [bin.label, String(bin.count)])}
          tableHead={['Rentang ER', 'Jumlah post']}
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={bins} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Jumlah post" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                <LabelList dataKey="count" position="top" fontSize={12} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="ER per kreator"
          caption="Diurutkan dari tertinggi; garis putus-putus adalah target rata-rata ER"
          table={perCreator.map(row => [row.creatorLabel, formatNumber(row.er, 2)])}
          tableHead={['Kreator', 'ER (%)']}
        >
          <ResponsiveContainer width="100%" height={Math.max(240, perCreator.length * 22 + 40)}>
            <BarChart data={perCreator} layout="vertical" margin={{ top: 8, right: 40, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="creatorLabel" width={80} interval={0} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value: number) => formatNumber(value, 2)} />
              {erGoal && <ReferenceLine x={erGoal.target} stroke="hsl(var(--foreground))" strokeDasharray="4 4" />}
              <Bar dataKey="er" name="ER (%)">
                {perCreator.map(row => (
                  <Cell
                    key={row.creatorKey}
                    fill={erGoal && (row.er as number) >= erGoal.target ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'}
                  />
                ))}
                <LabelList dataKey="er" position="right" fontSize={11} formatter={(value: number) => formatNumber(value, 1)} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {report.bandCounts && (
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Kategori engagement</h3>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {report.bandCounts.map(item => (
              <li key={item.label} className="rounded-md border border-border p-3 text-sm min-w-0">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{item.count} post</p>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-muted-foreground">
            Ambang kategori: {bands!.map(band => `${band.label} ≥ ${formatNumber(band.min, 0)}%`).join(', ')} (diatur admin).
          </p>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Views tertinggi dan terendah</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <RankList title="Tertinggi" rows={byViews.slice(0, 3)} />
          <RankList title="Terendah" rows={byViews.slice(-3).reverse()} />
        </div>
      </div>

      {report.rows.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Penilaian per post</h3>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[34rem] text-sm">
              <caption className="sr-only">Ringkasan views, interaksi, ER, dan notes konten per post</caption>
              <thead className="bg-muted text-left">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">Kreator</th>
                  <th scope="col" className="px-3 py-2 font-medium">Status</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Views</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Interaksi</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">ER (%)</th>
                  <th scope="col" className="px-3 py-2 font-medium">Notes Konten</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row, index) => (
                  <tr key={`${row.creatorKey}-${index}`} className="border-t border-border">
                    <th scope="row" className="px-3 py-2 text-left font-medium">{row.creatorLabel}</th>
                    <td className="px-3 py-2">{row.live ? 'Tayang' : 'Belum tayang'}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatNumber(row.views, 0)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatNumber(row.interactions, 0)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatNumber(row.er, 2)}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.contentNote?.trim() ? row.contentNote : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function GoalCard({ result }: { result: GoalResult }) {
  const { goal } = result;
  const percent = result.ratio === null ? 0 : Math.min(100, Math.round(result.ratio * 100));
  const digits = goal.metric === 'avg_er' || goal.metric === 'median_er' ? 2 : 0;
  return (
    <li className="min-w-0">
      <Card className="h-full">
        <CardContent className="space-y-2 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-medium break-words">{goal.label ?? goalMetricLabels[goal.metric]}</p>
              <p className="text-xs text-muted-foreground">{goalMetricLabels[goal.metric]}</p>
            </div>
            <p className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold">
              <span aria-hidden>{statusMark[result.status]} </span>
              {goalStatusLabels[result.status]}
            </p>
          </div>
          <p className="text-sm">
            {formatNumber(result.actual, digits)} dari target {formatNumber(goal.target, digits)}
            {result.ratio !== null && <> ({formatNumber(result.ratio * 100, 0)}%)</>}
          </p>
          <div
            role="progressbar"
            aria-label={`Pencapaian ${goal.label ?? goalMetricLabels[goal.metric]}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        </CardContent>
      </Card>
    </li>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-md border border-border p-3 min-w-0">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
  </div>
);

function StatsRow({ label, stats, digits }: { label: string; stats: Descriptive | null; digits: number }) {
  const cells = stats ? [stats.n, stats.mean, stats.median, stats.sd, stats.min, stats.q1, stats.q3, stats.max] : [];
  return (
    <tr className="border-t border-border">
      <th scope="row" className="px-3 py-2 text-left font-medium">{label}</th>
      {stats ? (
        cells.map((cell, index) => (
          <td key={index} className="px-3 py-2 tabular-nums">
            {formatNumber(cell as number | null, index === 0 ? 0 : digits)}
          </td>
        ))
      ) : (
        <td colSpan={8} className="px-3 py-2 text-muted-foreground">belum tersedia</td>
      )}
    </tr>
  );
}

function ChartCard({
  title,
  caption,
  children,
  table,
  tableHead,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
  table: string[][];
  tableHead: [string, string];
}) {
  return (
    <Card className="min-w-0">
      <CardContent className="space-y-2 p-4">
        <h3 className="font-medium">{title}</h3>
        <p className="text-xs text-muted-foreground">{caption}</p>
        <div role="img" aria-label={`${title}: ${table.map(row => row.join(' ')).join('; ')}`}>{children}</div>
        <details className="text-sm">
          <summary className="min-h-[44px] cursor-pointer py-2">Lihat data sebagai tabel</summary>
          <table className="w-full">
            <thead>
              <tr>
                <th scope="col" className="text-left">{tableHead[0]}</th>
                <th scope="col" className="text-right">{tableHead[1]}</th>
              </tr>
            </thead>
            <tbody>
              {table.map(row => (
                <tr key={row[0]}>
                  <td>{row[0]}</td>
                  <td className="text-right tabular-nums">{row[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </CardContent>
    </Card>
  );
}

function RankList({ title, rows }: { title: string; rows: Array<{ creatorKey: string; creatorLabel: string; views: number | null }> }) {
  return (
    <div className="rounded-md border border-border p-3 min-w-0">
      <p className="mb-1 text-sm font-medium">{title}</p>
      <ol className="space-y-1 text-sm">
        {rows.map(row => (
          <li key={row.creatorKey} className="flex justify-between gap-2">
            <span className="truncate">{row.creatorLabel}</span>
            <span className="shrink-0 tabular-nums">{formatNumber(row.views, 0)} views</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
