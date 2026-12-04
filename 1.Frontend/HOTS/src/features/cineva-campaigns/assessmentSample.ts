import type { CampaignGoal, EngagementBand, PostMetrics } from './assessment';

/**
 * Data contoh untuk pratinjau laporan brand. Sumber: angka dashboard engagement pada `4. Refrence/Assesment Liquid Sugoi Ice.xlsx`
 * (20 post Instagram). Hanya angka: kreator diganti alias "Kreator NN"; nama, kontak, alamat, dan tautan TIDAK disalin.
 * `sheetEr` adalah ER yang tersimpan di sheet dan hanya dipakai tes untuk mencocokkan hitungan mesin.
 */
const rows: Array<[number, number, number, number, number, number, number]> = [
  // likes, comments, shares, saves, reposts, views, sheetEr
  [20, 4, 0, 0, 3, 244, 11.06557377], [21, 9, 0, 0, 7, 406, 9.113300493], [56, 0, 0, 0, 2, 1641, 3.534430225], [8, 0, 0, 0, 1, 190, 4.736842105],
  [15, 0, 0, 1, 2, 511, 3.522504892], [9, 0, 0, 0, 1, 191, 5.235602094], [18, 0, 0, 1, 0, 1538, 1.235370611], [10, 1, 0, 0, 0, 312, 3.525641026],
  [13, 0, 0, 0, 0, 225, 5.777777778], [11, 0, 0, 0, 0, 223, 4.932735426], [51, 2, 0, 1, 0, 1228, 4.397394137], [2, 1, 1, 1, 1, 118, 5.084745763],
  [21, 6, 1, 0, 2, 561, 5.347593583], [29, 14, 0, 0, 2, 967, 4.653567735], [18, 6, 3, 3, 8, 546, 6.95970696], [33, 1, 0, 0, 3, 792, 4.671717172],
  [46, 7, 0, 0, 9, 400, 15.5], [33, 12, 1, 0, 21, 151, 44.37086093], [3, 2, 2, 0, 2, 87, 10.34482759], [18, 3, 4, 2, 4, 141, 21.9858156],
];

export const sampleSheetEr = rows.map(row => row[6]);
export const samplePosts: PostMetrics[] = rows.map(([likes, comments, shares, saves, reposts, views], index) => ({
  creatorKey: `kreator-${index + 1}`, creatorLabel: `Kreator ${String(index + 1).padStart(2, '0')}`, live: true, likes, comments, shares, saves, reposts, views,
}));

/** Target CONTOH untuk pratinjau; workbook tidak memuat target angka. Admin menetapkan target nyata per campaign. */
export const sampleGoals: CampaignGoal[] = [
  { id: 'g-posts', metric: 'posts_live', target: 24, label: 'Semua talent terpilih memposting' },
  { id: 'g-views', metric: 'total_views', target: 15_000, label: 'Jangkauan total' },
  { id: 'g-er', metric: 'avg_er', target: 5, label: 'Engagement di atas rata-rata kategori' },
  { id: 'g-done', metric: 'creators_completed', target: 20, label: 'Kreator menuntaskan posting dan insight' },
];
/** Ambang CONTOH meniru urutan label pada sheet; ambang sebenarnya belum dikonfirmasi pengguna. */
export const sampleBands: EngagementBand[] = [{ label: 'Awesome', min: 10 }, { label: 'Baik', min: 3 }, { label: 'Cukup', min: 0 }];
