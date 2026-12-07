/**
 * Budget campaign: definisi dan validasi. Tanpa dependensi supaya aman diimpor `model.ts`.
 *
 * Dua angka yang sengaja dibedakan: PLAFON (batas keras budget client, mis. Rp30.000.000) dan REALISASI (fee yang benar-benar
 * disepakati per talent, yang bisa berbeda antar kreator dan baru final setelah semua di-ACC). Selisihnya adalah sisa plafon.
 * Semua uang rupiah bulat. Hanya HQ pemilik yang melihat budget; proyeksi Creator membuangnya.
 */
export interface CampaignBudget {
  /** Yang dibayar client per talent terkonfirmasi (mis. 1.500.000). Dipakai menghitung pendapatan dan margin; opsional. */
  clientRatePerTalent?: number;
  /** Jumlah talent yang dicari (mis. 20). */
  targetTalents: number;
  /** Plafon eksplisit bila berbeda dari tarif x jumlah talent (mis. budget client 25.000.000). Wajib bila tarif client tidak diisi. */
  capAmount?: number;
  /** Alokasi awal ke tiap kreator (mis. 1.000.000) untuk proyeksi selagi tarif belum di-ACC. */
  plannedCreatorRate?: number;
  /** Biaya penanganan Cineva sebagai persen dari total budget client (client 2 Des 2026: 25-30% untuk budget di luar total campaign biasa). Anggaran KOL = plafon - biaya penanganan. Tidak boleh bersama adminFeePerTalent. */
  handlingPercent?: number;
  /** Biaya administrasi tetap per talent target (client 2 Des 2026: klien Cece Rp30.000-40.000 per KOL, sudah termasuk dalam budget total). Tidak boleh bersama handlingPercent. */
  adminFeePerTalent?: number;
  /** Anggaran marketing per assignment dihitung sebagai biaya Cineva. Bawaan: tidak (belum dikonfirmasi pengguna). */
  countMarketing?: boolean;
  /** Nilai produk non-tunai dihitung sebagai biaya Cineva. Bawaan: tidak (belum dikonfirmasi pengguna). */
  countProductBenefit?: boolean;
  /** Realisasi jumlah talent selesai (0..MAX_TARGET_TALENTS), opsional untuk perbandingan Deal Awal vs Realisasi Final. */
  finalTalentCount?: number;
  /** PIUTANG (PRODUCT) dalam rupiah bulat non-negatif, opsional. */
  productReceivable?: number;
  /** Persentase bagian Cineva dari handle fee (0..100, bawaan 60 saat menghitung split). */
  cinevaSharePercent?: number;
}

export interface BudgetMatrixSummary {
  initialBudgetAll: number;
  initialHandleFee: number;
  initialTotal: number;
  finalTalents: number;
  finalBudgetAll: number;
  finalHandleFee: number;
  productReceivable: number;
  finalTotal: number;
  cinevaSharePercent: number;
  cinevaShareAmount: number;
  partnerShareAmount: number;
}

export const MAX_TARGET_TALENTS = 1000;
const money = (value: unknown, min: number) => typeof value === 'number' && Number.isSafeInteger(value) && value >= min;

/** Plafon efektif: capAmount bila ada, jika tidak tarif client x jumlah talent; null bila tidak bisa dihitung. */
export function budgetCap(budget: CampaignBudget): number | null {
  if (budget.capAmount !== undefined) return budget.capAmount;
  if (budget.clientRatePerTalent !== undefined) return budget.clientRatePerTalent * budget.targetTalents;
  return null;
}

/** Biaya penanganan dalam rupiah bulat; 0 bila persen tidak diisi atau plafon tidak bisa dihitung. */
export function handlingFee(budget: CampaignBudget): number {
  const cap = budgetCap(budget);
  if (cap === null) return 0;
  if (budget.adminFeePerTalent !== undefined) return budget.adminFeePerTalent * budget.targetTalents;
  return budget.handlingPercent === undefined ? 0 : Math.round((cap * budget.handlingPercent) / 100);
}

/** Anggaran yang boleh dipakai untuk KOL (fee, dan marketing bila dihitung): plafon dikurangi biaya penanganan. */
export function creatorPool(budget: CampaignBudget): number | null {
  const cap = budgetCap(budget);
  return cap === null ? null : cap - handlingFee(budget);
}

/** Ringkasan Matrix 2026: perbandingan Deal Awal vs Realisasi Final, piutang produk, serta split Cineva vs Tim/Partner. */
export function budgetMatrixSummary(budget: CampaignBudget): BudgetMatrixSummary {
  const initialTotal = budgetCap(budget) ?? 0;
  const initialHandleFee = handlingFee(budget);
  const initialBudgetAll = Math.max(0, initialTotal - initialHandleFee);
  const finalTalents = budget.finalTalentCount ?? budget.targetTalents;
  const ratio = budget.targetTalents > 0 ? finalTalents / budget.targetTalents : 0;
  const finalBudgetAll = finalTalents === budget.targetTalents ? initialBudgetAll : Math.round(initialBudgetAll * ratio);
  const finalHandleFee =
    budget.adminFeePerTalent !== undefined
      ? budget.adminFeePerTalent * finalTalents
      : finalTalents === budget.targetTalents
        ? initialHandleFee
        : Math.round(initialHandleFee * ratio);
  const productReceivable = budget.productReceivable ?? 0;
  const finalTotal = finalBudgetAll + finalHandleFee + productReceivable;
  const cinevaSharePercent = budget.cinevaSharePercent ?? 60;
  const cinevaShareAmount = Math.round((finalHandleFee * cinevaSharePercent) / 100);
  const partnerShareAmount = finalHandleFee - cinevaShareAmount;
  return {
    initialBudgetAll,
    initialHandleFee,
    initialTotal,
    finalTalents,
    finalBudgetAll,
    finalHandleFee,
    productReceivable,
    finalTotal,
    cinevaSharePercent,
    cinevaShareAmount,
    partnerShareAmount,
  };
}

export function assertBudget(budget: CampaignBudget): CampaignBudget {
  if (!budget || typeof budget !== 'object' || Array.isArray(budget)) throw new Error('Budget campaign tidak valid.');
  if (!Number.isSafeInteger(budget.targetTalents) || budget.targetTalents < 1 || budget.targetTalents > MAX_TARGET_TALENTS)
    throw new Error(`Jumlah talent target harus 1 sampai ${MAX_TARGET_TALENTS}.`);
  if (budget.clientRatePerTalent !== undefined && !money(budget.clientRatePerTalent, 1)) throw new Error('Tarif client per talent harus rupiah bulat lebih dari 0.');
  if (budget.capAmount !== undefined && !money(budget.capAmount, 1)) throw new Error('Plafon budget harus rupiah bulat lebih dari 0.');
  if (budget.plannedCreatorRate !== undefined && !money(budget.plannedCreatorRate, 0)) throw new Error('Alokasi kreator harus rupiah bulat non-negatif.');
  if (budget.handlingPercent !== undefined && !(typeof budget.handlingPercent === 'number' && Number.isFinite(budget.handlingPercent) && budget.handlingPercent >= 0 && budget.handlingPercent <= 50))
    throw new Error('Persen biaya penanganan harus 0 sampai 50.');
  if (budget.adminFeePerTalent !== undefined && !money(budget.adminFeePerTalent, 0)) throw new Error('Biaya administrasi per talent harus rupiah bulat non-negatif.');
  if (budget.adminFeePerTalent !== undefined && budget.handlingPercent !== undefined) throw new Error('Pilih biaya administrasi per talent atau persen penanganan, bukan keduanya.');
  if (budget.adminFeePerTalent !== undefined && !Number.isSafeInteger(budget.adminFeePerTalent * budget.targetTalents)) throw new Error('Biaya administrasi terlalu besar.');
  if (budget.finalTalentCount !== undefined && (!Number.isSafeInteger(budget.finalTalentCount) || budget.finalTalentCount < 0 || budget.finalTalentCount > MAX_TARGET_TALENTS))
    throw new Error(`Jumlah talent realisasi harus 0 sampai ${MAX_TARGET_TALENTS}.`);
  if (budget.adminFeePerTalent !== undefined && budget.finalTalentCount !== undefined && !Number.isSafeInteger(budget.adminFeePerTalent * budget.finalTalentCount))
    throw new Error('Biaya administrasi realisasi terlalu besar.');
  if (budget.productReceivable !== undefined && !money(budget.productReceivable, 0)) throw new Error('Piutang produk harus rupiah bulat non-negatif.');
  if (budget.cinevaSharePercent !== undefined && !(typeof budget.cinevaSharePercent === 'number' && Number.isFinite(budget.cinevaSharePercent) && budget.cinevaSharePercent >= 0 && budget.cinevaSharePercent <= 100))
    throw new Error('Persen bagian Cineva harus 0 sampai 100.');
  for (const key of ['countMarketing', 'countProductBenefit'] as const)
    if (budget[key] !== undefined && typeof budget[key] !== 'boolean') throw new Error('Pengaturan budget tidak valid.');
  if (budget.clientRatePerTalent === undefined && budget.capAmount === undefined) throw new Error('Isi tarif client per talent atau plafon budget.');
  const cap = budgetCap(budget);
  if (cap === null || !Number.isSafeInteger(cap)) throw new Error('Plafon budget terlalu besar.');
  if (budget.plannedCreatorRate !== undefined && !Number.isSafeInteger(budget.plannedCreatorRate * budget.targetTalents)) throw new Error('Alokasi kreator terlalu besar.');
  return budget;
}
