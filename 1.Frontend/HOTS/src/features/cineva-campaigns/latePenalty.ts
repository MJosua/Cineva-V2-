/**
 * Pure domain model for Cineva KOL late-submission penalty (Handover Item 1, client 2 Dec 2026):
 * - Penalty is 2% to 10% of the agreed fee (PIC decides exact percent per case).
 * - Optional product replacement cost if the brand sent physical goods.
 * - Net payable fee never drops below zero; excess obligation is tracked separately as remainingDebt.
 * Zero React/DOM/DB/network dependencies; ready for both frontend preview and backend service reuse once schema E2 is approved.
 */
export const MIN_LATE_PENALTY_PERCENT = 2;
export const MAX_LATE_PENALTY_PERCENT = 10;

export interface LatePenaltyInput {
  agreedFee: number;
  /** Integer percentage chosen by PIC between 2 and 10 (inclusive). */
  penaltyPercent: number;
  /** True when the brand shipped physical product that must be reimbursed on late/breach policy. */
  brandSentProduct?: boolean;
  /** Product purchase/replacement cost in integer IDR; required >= 0 when brandSentProduct is true. */
  productReplacementCost?: number;
  reason?: string;
}

export interface LatePenaltyResult {
  agreedFee: number;
  penaltyPercent: number;
  feePenaltyAmount: number;
  productReplacementAmount: number;
  totalDeduction: number;
  netPayableFee: number;
  /** Positive only when totalDeduction exceeds agreedFee (e.g., expensive product reimbursement). */
  remainingDebt: number;
}

export function assertLatePenaltyInput(input: LatePenaltyInput): LatePenaltyInput {
  if (!Number.isSafeInteger(input.agreedFee) || input.agreedFee < 0) {
    throw new Error('Fee yang disepakati harus rupiah bulat non-negatif.');
  }
  if (!Number.isSafeInteger(input.penaltyPercent) || input.penaltyPercent < MIN_LATE_PENALTY_PERCENT || input.penaltyPercent > MAX_LATE_PENALTY_PERCENT) {
    throw new Error(`Persentase sanksi telat harus bilangan bulat antara ${MIN_LATE_PENALTY_PERCENT}% sampai ${MAX_LATE_PENALTY_PERCENT}%.`);
  }
  const replacement = input.productReplacementCost ?? 0;
  if (!Number.isSafeInteger(replacement) || replacement < 0) {
    throw new Error('Biaya penggantian produk harus rupiah bulat non-negatif.');
  }
  if (!input.brandSentProduct && replacement > 0) {
    throw new Error('Biaya penggantian produk hanya berlaku bila brand mengirim barang.');
  }
  return input;
}

export function calculateLatePenalty(input: LatePenaltyInput): LatePenaltyResult {
  assertLatePenaltyInput(input);
  const feePenaltyAmount = Math.round((input.agreedFee * input.penaltyPercent) / 100);
  const productReplacementAmount = input.brandSentProduct ? (input.productReplacementCost ?? 0) : 0;
  const totalDeduction = feePenaltyAmount + productReplacementAmount;
  const netPayableFee = Math.max(0, input.agreedFee - totalDeduction);
  const remainingDebt = Math.max(0, totalDeduction - input.agreedFee);
  return {
    agreedFee: input.agreedFee,
    penaltyPercent: input.penaltyPercent,
    feePenaltyAmount,
    productReplacementAmount,
    totalDeduction,
    netPayableFee,
    remainingDebt,
  };
}
