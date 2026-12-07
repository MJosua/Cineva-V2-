/** @purpose Pure, strict integer-IDR budget calculator matching MATRIX CAMPAIGN DATA 2026 (deal awal vs final realisasi + 60/40 handle fee split). */

export class BudgetValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'BudgetValidationError';
    this.code = 'BUDGET_VALIDATION';
    this.status = 422;
    this.details = details;
  }
}

const isNonNegSafeInt = value => Number.isSafeInteger(value) && value >= 0;

/**
 * Calculates Deal Awal and Final Realisasi budget breakdown in integer IDR.
 *
 * @param {object} input
 * @param {number} input.targetTalents - Planned talent count (integer 1..1000).
 * @param {number} [input.finalTalents] - Realized talent count (integer 0..1000; defaults to targetTalents).
 * @param {number} input.feePerTalent - Creator fee per talent in integer IDR (>= 0).
 * @param {number} [input.handleFeePerTalent] - Handle/admin fee per talent in integer IDR (>= 0).
 * @param {number} [input.handlingPercent] - Alternative handling fee percentage (0..100) when handleFeePerTalent is omitted.
 * @param {number} [input.productReceivable=0] - Piutang produk in integer IDR (>= 0).
 * @param {number} [input.cinevaSharePercent=60] - Cineva share of final handle fee (integer 0..100).
 */
export function calculateMatrixBudget(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new BudgetValidationError('Input budget harus berupa objek.');
  }

  const {
    targetTalents,
    finalTalents = targetTalents,
    feePerTalent,
    handleFeePerTalent,
    handlingPercent,
    productReceivable = 0,
    cinevaSharePercent = 60,
  } = input;

  const issues = [];

  if (!Number.isSafeInteger(targetTalents) || targetTalents < 1 || targetTalents > 1000) {
    issues.push({ path: 'targetTalents', message: 'targetTalents harus bilangan bulat 1..1000.' });
  }
  if (!Number.isSafeInteger(finalTalents) || finalTalents < 0 || finalTalents > 1000) {
    issues.push({ path: 'finalTalents', message: 'finalTalents harus bilangan bulat 0..1000.' });
  }
  if (!isNonNegSafeInt(feePerTalent)) {
    issues.push({ path: 'feePerTalent', message: 'feePerTalent harus rupiah bulat non-negatif.' });
  }

  const hasPerTalent = handleFeePerTalent !== undefined && handleFeePerTalent !== null;
  const hasPercent = handlingPercent !== undefined && handlingPercent !== null;

  if (hasPerTalent && !isNonNegSafeInt(handleFeePerTalent)) {
    issues.push({ path: 'handleFeePerTalent', message: 'handleFeePerTalent harus rupiah bulat non-negatif.' });
  }
  if (hasPercent && (typeof handlingPercent !== 'number' || !Number.isFinite(handlingPercent) || handlingPercent < 0 || handlingPercent > 100)) {
    issues.push({ path: 'handlingPercent', message: 'handlingPercent harus angka 0..100.' });
  }
  if (hasPerTalent && hasPercent && handleFeePerTalent > 0 && handlingPercent > 0) {
    issues.push({ path: 'handleFeePerTalent', message: 'Pilih salah satu antara handleFeePerTalent atau handlingPercent.' });
  }

  if (!isNonNegSafeInt(productReceivable)) {
    issues.push({ path: 'productReceivable', message: 'productReceivable harus rupiah bulat non-negatif.' });
  }
  if (!Number.isSafeInteger(cinevaSharePercent) || cinevaSharePercent < 0 || cinevaSharePercent > 100) {
    issues.push({ path: 'cinevaSharePercent', message: 'cinevaSharePercent harus bilangan bulat 0..100.' });
  }

  if (issues.length > 0) {
    throw new BudgetValidationError(issues[0].message, issues);
  }

  const dealBudgetAll = targetTalents * feePerTalent;
  const finalBudgetAll = finalTalents * feePerTalent;

  let dealHandleFee = 0;
  let finalHandleFee = 0;
  if (hasPerTalent && handleFeePerTalent > 0) {
    dealHandleFee = targetTalents * handleFeePerTalent;
    finalHandleFee = finalTalents * handleFeePerTalent;
  } else if (hasPercent && handlingPercent > 0) {
    dealHandleFee = Math.round((dealBudgetAll * handlingPercent) / 100);
    finalHandleFee = Math.round((finalBudgetAll * handlingPercent) / 100);
  }

  const dealTotal = dealBudgetAll + dealHandleFee;
  const finalTotal = finalBudgetAll + finalHandleFee + productReceivable;

  const cinevaShare = Math.round((finalHandleFee * cinevaSharePercent) / 100);
  const partnerShare = finalHandleFee - cinevaShare;

  if (!Number.isSafeInteger(dealTotal) || !Number.isSafeInteger(finalTotal)) {
    throw new BudgetValidationError('Total budget melebihi batas bilangan bulat aman.');
  }

  return {
    dealAwal: {
      talents: targetTalents,
      budgetAll: dealBudgetAll,
      handleFee: dealHandleFee,
      total: dealTotal,
    },
    finalRealisasi: {
      talents: finalTalents,
      budgetAll: finalBudgetAll,
      handleFee: finalHandleFee,
      productReceivable,
      total: finalTotal,
      cinevaSharePercent,
      cinevaShare,
      partnerShare,
    },
  };
}
