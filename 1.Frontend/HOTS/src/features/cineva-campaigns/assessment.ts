/**
 * Laporan assessment untuk brand: statistik deskriptif (gaya SPSS) dan pencapaian tujuan campaign dari snapshot insight.
 * Fungsi murni tanpa akses data: sumber (insight per post) dan target (goal) diberikan pemanggil.
 *
 * Aturan yang dijaga:
 * - ER berbasis VIEWS: (likes + comments + shares + saves + reposts) / views x 100, dalam poin persentase (6 berarti 6%).
 *   Ini ER yang dipakai sheet assessment, bukan ER berbasis followers.
 * - Data kosong atau views 0 adalah "belum tersedia" dan dikeluarkan dari statistik; tidak pernah dianggap nol.
 * - Kategori (mis. Awesome/Baik/Cukup) HANYA lewat ambang yang diatur admin (`bands`); tidak ada ambang bawaan.
 * - Laporan memakai label kreator (alias), tidak membawa nama, WhatsApp, atau alamat.
 */
export interface PostMetrics {
  creatorKey: string;
  /** Alias tampilan untuk brand, mis. "Kreator 01"; bukan nama asli. */
  creatorLabel: string;
  live: boolean;
  likes: number | null; comments: number | null; shares: number | null; saves: number | null; reposts: number | null; views: number | null;
  /** Catatan kualitatif konten per post (opsional, additive Matrix 2026). */
  contentNote?: string;
}
/** Alias additive untuk metrik post assessment. */
export type AssessmentPost = PostMetrics;

export type GoalMetric = 'posts_live' | 'total_views' | 'total_interactions' | 'avg_er' | 'median_er' | 'creators_completed';
export const goalMetricLabels: Record<GoalMetric, string> = {
  posts_live: 'Posting tayang',
  total_views: 'Total views',
  total_interactions: 'Total interaksi',
  avg_er: 'Rata-rata ER (views)',
  median_er: 'Median ER (views)',
  creators_completed: 'Kreator selesai (tayang + insight)',
};
export interface CampaignGoal { id: string; metric: GoalMetric; target: number; label?: string }
export interface EngagementBand { label: string; min: number }

export interface Descriptive { n: number; mean: number; median: number; sd: number | null; min: number; max: number; q1: number; q3: number }
export type GoalStatus = 'achieved' | 'near' | 'behind' | 'unavailable';
export interface GoalResult { goal: CampaignGoal; actual: number | null; ratio: number | null; status: GoalStatus }
export interface PostRow { creatorKey: string; creatorLabel: string; live: boolean; views: number | null; interactions: number | null; er: number | null; contentNote?: string }

const METRICS = ['likes', 'comments', 'shares', 'saves', 'reposts'] as const;
const count = (value: number | null) => value !== null && Number.isFinite(value) && value >= 0;

/** Jumlah interaksi; null bila salah satu metrik belum tersedia (tidak ditebak). */
export function interactions(post: PostMetrics): number | null {
  let total = 0;
  for (const key of METRICS) { const value = post[key]; if (!count(value)) return null; total += value as number; }
  return total;
}
/** ER berbasis views dalam poin persentase; null bila interaksi atau views belum tersedia, atau views 0. */
export function postEngagementRate(post: PostMetrics): number | null {
  const total = interactions(post);
  if (total === null || !count(post.views) || (post.views as number) <= 0) return null;
  return (total / (post.views as number)) * 100;
}

/** Persentil dengan interpolasi linear (sama dengan QUARTILE.INC di Excel dan metode default R/SPSS-compatible). */
export function percentile(sorted: number[], p: number): number {
  if (!sorted.length) throw new Error('Data kosong.');
  const position = (sorted.length - 1) * p, low = Math.floor(position), high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}
/** Statistik deskriptif. Simpangan baku adalah simpangan sampel (n - 1) dan null bila n < 2. Null bila tidak ada data. */
export function describe(values: Array<number | null | undefined>): Descriptive | null {
  const data = values.filter((value): value is number => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b);
  if (!data.length) return null;
  const n = data.length, mean = data.reduce((sum, value) => sum + value, 0) / n;
  const sd = n < 2 ? null : Math.sqrt(data.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1));
  return { n, mean, median: percentile(data, 0.5), sd, min: data[0], max: data[n - 1], q1: percentile(data, 0.25), q3: percentile(data, 0.75) };
}

export interface HistogramBin { from: number; to: number; count: number; label: string }
/** Histogram dengan lebar bin tetap; nilai tertinggi masuk bin terakhir. `edges` harus naik ketat. */
export function histogram(values: number[], edges: number[]): HistogramBin[] {
  if (edges.length < 2 || edges.some((edge, index) => index > 0 && edge <= edges[index - 1])) throw new Error('Batas bin harus naik ketat dan minimal dua.');
  const bins = edges.slice(0, -1).map((from, index) => ({ from, to: edges[index + 1], count: 0, label: `${from}–${edges[index + 1]}` }));
  for (const value of values) {
    if (!Number.isFinite(value) || value < edges[0] || value > edges[edges.length - 1]) continue;
    const index = bins.findIndex((bin, i) => value >= bin.from && (value < bin.to || i === bins.length - 1));
    if (index >= 0) bins[index].count += 1;
  }
  return bins;
}

/** Kategori dari ambang yang diatur admin; tanpa ambang tidak ada kategori. Ambang dipakai dari yang tertinggi. */
export function bandFor(value: number | null, bands: EngagementBand[] | undefined): string | null {
  if (value === null || !bands?.length) return null;
  const found = [...bands].sort((a, b) => b.min - a.min).find(band => value >= band.min);
  return found?.label ?? null;
}

export const NEAR_RATIO = 0.75;
export function goalProgress(goal: CampaignGoal, actual: number | null, nearRatio = NEAR_RATIO): GoalResult {
  if (!Number.isFinite(goal.target) || goal.target <= 0) throw new Error('Target tujuan harus lebih dari 0.');
  if (actual === null || !Number.isFinite(actual)) return { goal, actual: null, ratio: null, status: 'unavailable' };
  const ratio = actual / goal.target;
  return { goal, actual, ratio, status: ratio >= 1 ? 'achieved' : ratio >= nearRatio ? 'near' : 'behind' };
}

export interface Assessment {
  rows: PostRow[];
  views: Descriptive | null; interactions: Descriptive | null; er: Descriptive | null;
  totals: { views: number | null; interactions: number | null; postsLive: number; creators: number };
  unavailable: { er: number; views: number };
  goals: GoalResult[];
  bandCounts: Array<{ label: string; count: number }> | null;
}

export function buildAssessment(posts: PostMetrics[], goals: CampaignGoal[], bands?: EngagementBand[]): Assessment {
  const rows: PostRow[] = posts.map(post => ({
    creatorKey: post.creatorKey,
    creatorLabel: post.creatorLabel,
    live: post.live,
    views: count(post.views) ? post.views : null,
    interactions: interactions(post),
    er: postEngagementRate(post),
    ...(post.contentNote !== undefined ? { contentNote: post.contentNote } : {}),
  }));
  const sum = (values: Array<number | null>) => { const usable = values.filter((value): value is number => value !== null); return usable.length ? usable.reduce((a, b) => a + b, 0) : null; };
  const live = rows.filter(row => row.live), erValues = rows.map(row => row.er);
  const erStats = describe(erValues);
  const totals = { views: sum(rows.map(row => row.views)), interactions: sum(rows.map(row => row.interactions)), postsLive: live.length, creators: new Set(rows.map(row => row.creatorKey)).size };
  const completed = new Set(live.filter(row => row.er !== null).map(row => row.creatorKey)).size;
  const actualFor: Record<GoalMetric, number | null> = {
    posts_live: totals.postsLive, total_views: totals.views, total_interactions: totals.interactions,
    avg_er: erStats?.mean ?? null, median_er: erStats?.median ?? null, creators_completed: completed,
  };
  const bandLabels = bands?.length ? [...bands].sort((a, b) => b.min - a.min).map(band => band.label) : null;
  const bandCounts = bandLabels ? [...bandLabels.map(label => ({ label, count: rows.filter(row => bandFor(row.er, bands) === label).length })), { label: 'Di bawah ambang', count: rows.filter(row => row.er !== null && bandFor(row.er, bands) === null).length }] : null;
  return {
    rows, views: describe(rows.map(row => row.views)), interactions: describe(rows.map(row => row.interactions)), er: erStats, totals,
    unavailable: { er: rows.filter(row => row.er === null).length, views: rows.filter(row => row.views === null).length },
    goals: goals.map(goal => goalProgress(goal, actualFor[goal.metric])), bandCounts,
  };
}

/** Angka dengan koma desimal gaya Indonesia dan pemisah ribuan titik; null menjadi "belum tersedia". */
export function formatNumber(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'belum tersedia';
  const [whole, fraction] = value.toFixed(digits).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${fraction ? `,${fraction}` : ''}`;
}
export const goalStatusLabels: Record<GoalStatus, string> = { achieved: 'Tercapai', near: 'Mendekati target', behind: 'Belum tercapai', unavailable: 'Data belum tersedia' };
