/**
 * Grade creator dari Engagement Rate (disetujui pengguna 1 Des 2026, usulan paling dekat dengan jawaban client 2 Nov dan skala
 * umum di tangkapan layar): Premium >= 7%, A >= 5%, B >= 3%, C di bawahnya; di bawah 1% ditandai rendah. Ambang boleh diubah admin.
 * ER yang dinilai = Mean ER dari 10 postingan terakhir (ER terhadap followers). Kurang dari 10 postingan tetap dihitung dari yang
 * ada dan diberi tanda data belum cukup. Tanpa data sama sekali, grade null (tidak pernah dianggap 0).
 */
export type CreatorGrade = 'Premium' | 'A' | 'B' | 'C';

export interface GradeThresholds { premium: number; a: number; b: number; low: number }
export const DEFAULT_GRADE_THRESHOLDS: GradeThresholds = { premium: 7, a: 5, b: 3, low: 1 };
export const GRADE_WINDOW = 10;

export interface GradeResult {
  grade: CreatorGrade | null;
  /** Mean ER (persen) dari postingan yang dipakai; null bila tidak ada data. */
  er: number | null;
  /** Jumlah postingan yang benar-benar dipakai (maksimal GRADE_WINDOW). */
  posts: number;
  /** True bila postingan kurang dari GRADE_WINDOW. */
  insufficientData: boolean;
  /** True bila ER di bawah ambang rendah. */
  low: boolean;
}

export function assertThresholds(t: GradeThresholds): GradeThresholds {
  const values = [t?.premium, t?.a, t?.b, t?.low];
  if (!values.every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0)) throw new Error('Ambang grade harus angka non-negatif.');
  if (!(t.premium > t.a && t.a > t.b && t.b >= t.low)) throw new Error('Ambang grade harus menurun: Premium > A > B >= rendah.');
  return t;
}

/** ERs: ER postingan terbaru lebih dulu (persen). Nilai yang bukan angka hingga atau negatif dibuang, bukan dihitung 0. */
export function gradeCreator(ers: readonly (number | null | undefined)[], thresholds: GradeThresholds = DEFAULT_GRADE_THRESHOLDS): GradeResult {
  assertThresholds(thresholds);
  const used = ers.filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0).slice(0, GRADE_WINDOW);
  if (!used.length) return { grade: null, er: null, posts: 0, insufficientData: true, low: false };
  const er = used.reduce((sum, v) => sum + v, 0) / used.length;
  const grade: CreatorGrade = er >= thresholds.premium ? 'Premium' : er >= thresholds.a ? 'A' : er >= thresholds.b ? 'B' : 'C';
  return { grade, er, posts: used.length, insufficientData: used.length < GRADE_WINDOW, low: er < thresholds.low };
}
