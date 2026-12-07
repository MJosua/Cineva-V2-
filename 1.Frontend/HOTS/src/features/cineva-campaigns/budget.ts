import type { Campaign } from './model';
import { readFinance, totalPaid } from './finance.ts';
import { budgetCap, budgetMatrixSummary, handlingFee, type BudgetMatrixSummary } from './budgetModel.ts';

export { budgetMatrixSummary, type BudgetMatrixSummary };

/** Status terhadap plafon: `within` di bawah, `at_cap` tepat sama, `over` melebihi. */
export type CapStatus = 'within' | 'at_cap' | 'over';
const statusOf = (amount: number, cap: number): CapStatus => (amount > cap ? 'over' : amount === cap ? 'at_cap' : 'within');

export interface BudgetSummary {
  /** Total budget client (plafon). */
  cap: number;
  /** Biaya penanganan Cineva dari plafon; 0 bila persen tidak diisi. */
  handling: number;
  /** Anggaran KOL = plafon - biaya penanganan. Realisasi, sisa, dan status dihitung terhadap angka ini. */
  pool: number;
  targetTalents: number;
  /** Assignment terkonfirmasi di campaign. */
  confirmed: number;
  /** Slot yang belum terisi dibanding target (tidak pernah negatif). */
  openSlots: number;
  /** Assignment yang tarifnya belum ditetapkan (fee 0). */
  unsetRates: number;
  /** REALISASI: jumlah yang disepakati dan dihitung sebagai biaya Cineva. */
  committed: number;
  /** Fee tunai yang sudah dibayarkan ke kreator. */
  paid: number;
  /** Sisa plafon; negatif berarti melebihi plafon. */
  remaining: number;
  /** Realisasi dibagi plafon, dalam persen. */
  utilization: number;
  status: CapStatus;
  /** Rata-rata fee tunai per assignment yang sudah punya tarif; null bila belum ada. */
  averageFee: number | null;
  /** Alokasi awal x jumlah talent; null bila tidak diisi. */
  plannedCreatorCost: number | null;
  /** Proyeksi akhir: realisasi + (assignment tanpa tarif x alokasi awal); null bila alokasi awal tidak diisi. */
  projected: number | null;
  projectedStatus: CapStatus | null;
  /** Dibayar client = tarif client x talent terkonfirmasi, dibatasi plafon; null bila tarif client tidak diisi. */
  clientRevenue: number | null;
  /** Pendapatan client dikurangi realisasi; null bila pendapatan tidak bisa dihitung. Bukan laba bersih. */
  margin: number | null;
  /** Margin dibagi pendapatan, dalam persen. */
  marginPercent: number | null;
}

/** Ringkasan budget dari assignment campaign. Null bila campaign tidak punya budget. */
export function budgetSummary(campaign: Campaign): BudgetSummary | null {
  const budget = campaign.budget;
  if (!budget) return null;
  const cap = budgetCap(budget);
  if (cap === null) return null;
  const handling = handlingFee(budget), pool = cap - handling;
  let committed = 0, paid = 0, unsetRates = 0, feeTotal = 0, feeCount = 0;
  for (const assignment of campaign.assignments) {
    const finance = readFinance(assignment);
    committed += finance.feeAmount + (budget.countMarketing ? finance.marketingAmount : 0) + (budget.countProductBenefit ? finance.productBenefitAmount : 0);
    paid += totalPaid(finance);
    if (finance.feeAmount === 0) unsetRates += 1; else { feeTotal += finance.feeAmount; feeCount += 1; }
  }
  const confirmed = campaign.assignments.length;
  const projected = budget.plannedCreatorRate === undefined ? null : committed + unsetRates * budget.plannedCreatorRate;
  const clientRevenue = budget.clientRatePerTalent === undefined ? null : Math.min(cap, budget.clientRatePerTalent * confirmed);
  const margin = clientRevenue === null ? null : clientRevenue - committed;
  return {
    cap, handling, pool, targetTalents: budget.targetTalents, confirmed, openSlots: Math.max(0, budget.targetTalents - confirmed), unsetRates,
    committed, paid, remaining: pool - committed, utilization: pool > 0 ? (committed / pool) * 100 : (committed > 0 ? 100 : 0), status: statusOf(committed, pool),
    averageFee: feeCount ? feeTotal / feeCount : null,
    plannedCreatorCost: budget.plannedCreatorRate === undefined ? null : budget.plannedCreatorRate * budget.targetTalents,
    projected, projectedStatus: projected === null ? null : statusOf(projected, pool),
    clientRevenue, margin, marginPercent: margin === null || !clientRevenue ? null : (margin / clientRevenue) * 100,
  };
}

const rupiah = (value: number) => `Rp${String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
/**
 * Penjaga plafon keras. Perubahan ditolak bila hasilnya melebihi plafon DAN realisasi naik atau plafon turun. Dengan begitu
 * campaign yang sudah melebihi plafon tetap bisa menurunkan fee atau mengubah hal lain, tetapi tidak bisa menambah komitmen.
 */
export function assertBudgetChange(before: Campaign, after: Campaign): void {
  const next = budgetSummary(after), previous = budgetSummary(before);
  if (!next) {
    if (previous && previous.committed > 0) throw new Error('Budget tidak boleh dihapus setelah ada fee yang disepakati.');
    return;
  }
  if (next.status !== 'over') return;
  if (!previous || next.committed > previous.committed || next.cap < previous.cap)
    throw new Error(next.handling > 0
      ? `Fee yang disepakati ${rupiah(next.committed)} melebihi anggaran KOL ${rupiah(next.pool)} setelah biaya penanganan ${rupiah(next.handling)} (selisih ${rupiah(next.committed - next.pool)}).`
      : `Fee yang disepakati ${rupiah(next.committed)} melebihi plafon budget ${rupiah(next.cap)} (selisih ${rupiah(next.committed - next.cap)}).`);
}
