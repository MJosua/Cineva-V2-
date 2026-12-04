import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLatePenalty,
  MAX_LATE_PENALTY_PERCENT,
  MIN_LATE_PENALTY_PERCENT,
} from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/latePenalty.ts';

describe('Cineva late-submission penalty (2-10% of agreed fee + product replacement)', () => {
  it('computes 2% and 10% boundary deductions accurately', () => {
    const low = calculateLatePenalty({ agreedFee: 350_000, penaltyPercent: MIN_LATE_PENALTY_PERCENT });
    assert.equal(low.feePenaltyAmount, 7_000);
    assert.equal(low.productReplacementAmount, 0);
    assert.equal(low.totalDeduction, 7_000);
    assert.equal(low.netPayableFee, 343_000);
    assert.equal(low.remainingDebt, 0);

    const high = calculateLatePenalty({ agreedFee: 350_000, penaltyPercent: MAX_LATE_PENALTY_PERCENT });
    assert.equal(high.feePenaltyAmount, 35_000);
    assert.equal(high.netPayableFee, 315_000);
  });

  it('adds product replacement cost when brandSentProduct is true and tracks remainingDebt if deduction exceeds fee', () => {
    const withProduct = calculateLatePenalty({
      agreedFee: 350_000,
      penaltyPercent: 5,
      brandSentProduct: true,
      productReplacementCost: 110_000,
    });
    assert.equal(withProduct.feePenaltyAmount, 17_500);
    assert.equal(withProduct.productReplacementAmount, 110_000);
    assert.equal(withProduct.totalDeduction, 127_500);
    assert.equal(withProduct.netPayableFee, 222_500);
    assert.equal(withProduct.remainingDebt, 0);

    const exceedsFee = calculateLatePenalty({
      agreedFee: 100_000,
      penaltyPercent: 10,
      brandSentProduct: true,
      productReplacementCost: 150_000,
    });
    assert.equal(exceedsFee.totalDeduction, 160_000);
    assert.equal(exceedsFee.netPayableFee, 0);
    assert.equal(exceedsFee.remainingDebt, 60_000);
  });

  it('rejects out-of-range percentages, non-integers, negative amounts, and product cost without brand shipment', () => {
    assert.throws(() => calculateLatePenalty({ agreedFee: 350_000, penaltyPercent: 1 }));
    assert.throws(() => calculateLatePenalty({ agreedFee: 350_000, penaltyPercent: 11 }));
    assert.throws(() => calculateLatePenalty({ agreedFee: 350_000, penaltyPercent: 2.5 }));
    assert.throws(() => calculateLatePenalty({ agreedFee: -1, penaltyPercent: 5 }));
    assert.throws(() => calculateLatePenalty({ agreedFee: 350_000, penaltyPercent: 5, brandSentProduct: false, productReplacementCost: 50_000 }));
  });
});
