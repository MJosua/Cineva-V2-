import test from 'node:test';
import assert from 'node:assert/strict';
import type { Campaign, TalentAssignment } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/model';
import { assertBudget, budgetCap, type CampaignBudget } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/budgetModel';
import { assertBudgetChange, budgetSummary } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/budget';
import { configureFinance } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/finance';
import { createCampaignRepository } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/repository';
import { planCreateBody } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/apiMapping';

const hq = { id: 'hq-1', product: 'hq' as const }, creator = { id: 'creator-1', product: 'creator' as const };
const assignment = (index: number, fee: number, extra: { marketing?: number; product?: number; paid?: number } = {}): TalentAssignment => ({
  id: `a${index}`, batchId: 'b', creatorId: 'creator-1', creatorName: `Kreator ${index}`, socialProfiles: [], deliverables: [],
  finance: { feeAmount: fee, marketingAmount: extra.marketing ?? 0, productBenefitAmount: extra.product ?? 0, processing: false, insights: [],
    payments: extra.paid ? [{ id: `p${index}`, amount: extra.paid, paidAt: '2026-12-01', evidence: 'ref' }] : [] },
});
const campaign = (budget: CampaignBudget | undefined, assignments: TalentAssignment[]): Campaign => ({
  id: 'c', ownerId: 'hq-1', title: 'T', brand: 'B', brief: 'b', objective: 'o', audience: 'a', messaging: 'm', milestones: [], batches: [{ id: 'b', name: 'B' }], products: [], assignments, ...(budget ? { budget } : {}),
});
const fees = (count: number, fee: number, from = 1) => Array.from({ length: count }, (_, i) => assignment(from + i, fee));

test('budget validation: counts, money, and a required ceiling', () => {
  assert.doesNotThrow(() => assertBudget({ targetTalents: 20, clientRatePerTalent: 1_500_000, plannedCreatorRate: 1_000_000 }));
  assert.doesNotThrow(() => assertBudget({ targetTalents: 20, capAmount: 25_000_000 }));
  for (const bad of [
    { targetTalents: 0, capAmount: 1 }, { targetTalents: 1.5, capAmount: 1 }, { targetTalents: 1001, capAmount: 1 },
    { targetTalents: 5 }, { targetTalents: 5, capAmount: 0 }, { targetTalents: 5, capAmount: -1 }, { targetTalents: 5, clientRatePerTalent: 10.5 },
    { targetTalents: 5, capAmount: 100, plannedCreatorRate: -1 }, { targetTalents: 5, capAmount: 100, countMarketing: 'ya' },
    { targetTalents: 1000, clientRatePerTalent: Number.MAX_SAFE_INTEGER }, null, [],
  ]) assert.throws(() => assertBudget(bad as never), undefined, JSON.stringify(bad));
  assert.equal(budgetCap({ targetTalents: 20, clientRatePerTalent: 1_500_000 }), 30_000_000);
  assert.equal(budgetCap({ targetTalents: 20, clientRatePerTalent: 1_500_000, capAmount: 25_000_000 }), 25_000_000, 'an explicit ceiling wins');
});

test('example 1: client Rp1,5jt per talent x 20, creators Rp1jt: ceiling 30jt, cost 20jt, margin 10jt', () => {
  const summary = budgetSummary(campaign({ targetTalents: 20, clientRatePerTalent: 1_500_000, plannedCreatorRate: 1_000_000 }, fees(20, 1_000_000)))!;
  assert.equal(summary.cap, 30_000_000);
  assert.equal(summary.committed, 20_000_000);
  assert.equal(summary.remaining, 10_000_000);
  assert.equal(summary.clientRevenue, 30_000_000);
  assert.equal(summary.margin, 10_000_000);
  assert.ok(Math.abs(summary.marginPercent! - 33.3333) < 0.001);
  assert.equal(summary.status, 'within');
  assert.deepEqual([summary.confirmed, summary.openSlots, summary.unsetRates], [20, 0, 0]);
  assert.equal(summary.plannedCreatorCost, 20_000_000);
});

test('example 2: budget 25jt, creators differ, final 23,7jt: the remaining 1,3jt is visible', () => {
  const rows = [...fees(10, 1_200_000), ...fees(10, 1_170_000, 11)];
  const summary = budgetSummary(campaign({ targetTalents: 20, capAmount: 25_000_000 }, rows))!;
  assert.equal(summary.committed, 23_700_000);
  assert.equal(summary.remaining, 1_300_000);
  assert.ok(Math.abs(summary.utilization - 94.8) < 1e-9);
  assert.equal(summary.status, 'within');
  assert.equal(summary.clientRevenue, null, 'without a client rate the revenue is not guessed');
  assert.equal(summary.margin, null);
  assert.ok(Math.abs(summary.averageFee! - 1_185_000) < 1e-6, 'rates differ per creator and the average says so');
});

test('rates that are not agreed yet are projected from the planned allocation, not assumed', () => {
  const rows = [...fees(15, 1_000_000), ...fees(5, 0, 16)];
  const summary = budgetSummary(campaign({ targetTalents: 20, capAmount: 25_000_000, plannedCreatorRate: 1_500_000 }, rows))!;
  assert.equal(summary.unsetRates, 5);
  assert.equal(summary.committed, 15_000_000, 'only agreed fees are committed');
  assert.equal(summary.projected, 22_500_000);
  assert.equal(summary.projectedStatus, 'within');
  const tight = budgetSummary(campaign({ targetTalents: 20, capAmount: 20_000_000, plannedCreatorRate: 1_500_000 }, rows))!;
  assert.equal(tight.projected, 22_500_000);
  assert.equal(tight.projectedStatus, 'over', 'the projection warns before the ceiling is actually crossed');
  assert.equal(tight.status, 'within');
  assert.equal(budgetSummary(campaign({ targetTalents: 20, capAmount: 25_000_000 }, rows))!.projected, null, 'no planned allocation, no projection');
});

test('marketing and product value count as Cineva cost only when the budget says so', () => {
  const rows = [assignment(1, 1_000_000, { marketing: 100_000, product: 110_000, paid: 400_000 })];
  const base = { targetTalents: 5, capAmount: 10_000_000 };
  assert.equal(budgetSummary(campaign(base, rows))!.committed, 1_000_000);
  assert.equal(budgetSummary(campaign({ ...base, countMarketing: true }, rows))!.committed, 1_100_000);
  assert.equal(budgetSummary(campaign({ ...base, countMarketing: true, countProductBenefit: true }, rows))!.committed, 1_210_000);
  assert.equal(budgetSummary(campaign(base, rows))!.paid, 400_000, 'cash paid is tracked separately from the commitment');
});

test('cap status, open slots, revenue cap, and no budget', () => {
  assert.equal(budgetSummary(campaign({ targetTalents: 5, capAmount: 5_000_000 }, fees(5, 1_000_000)))!.status, 'at_cap');
  const over = budgetSummary(campaign({ targetTalents: 5, capAmount: 4_000_000 }, fees(5, 1_000_000)))!;
  assert.deepEqual([over.status, over.remaining], ['over', -1_000_000]);
  assert.equal(budgetSummary(campaign({ targetTalents: 5, capAmount: 9_000_000 }, fees(2, 1_000_000)))!.openSlots, 3);
  assert.equal(budgetSummary(campaign({ targetTalents: 2, capAmount: 9_000_000 }, fees(4, 1_000_000)))!.openSlots, 0, 'never negative');
  const capped = budgetSummary(campaign({ targetTalents: 10, clientRatePerTalent: 2_000_000, capAmount: 5_000_000 }, fees(4, 1_000_000)))!;
  assert.equal(capped.clientRevenue, 5_000_000, 'the client never pays beyond the ceiling');
  assert.equal(budgetSummary(campaign(undefined, fees(2, 1_000_000))), null);
  const empty = budgetSummary(campaign({ targetTalents: 5, capAmount: 5_000_000 }, []))!;
  assert.deepEqual([empty.committed, empty.averageFee, empty.utilization], [0, null, 0]);
});

test('the ceiling is hard for increases and decreases stay possible', () => {
  const budget = { targetTalents: 20, capAmount: 25_000_000 };
  const ok = campaign(budget, [...fees(10, 1_200_000), ...fees(10, 1_170_000, 11)]);
  const raise = campaign(budget, [...fees(10, 1_200_000), ...fees(9, 1_170_000, 11), assignment(20, 2_970_000)]);
  // 12.000.000 + 9 x 1.170.000 + 2.970.000 = 25.500.000, which is Rp500.000 above the Rp25.000.000 ceiling.
  assert.throws(() => assertBudgetChange(ok, raise), /Rp25\.500\.000 melebihi plafon budget Rp25\.000\.000 \(selisih Rp500\.000\)/);
  assert.doesNotThrow(() => assertBudgetChange(ok, campaign(budget, [...fees(10, 1_200_000), ...fees(9, 1_170_000, 11), assignment(20, 1_300_000)])), 'still within the ceiling');
  const already = campaign({ targetTalents: 5, capAmount: 4_000_000 }, fees(5, 1_000_000));
  assert.doesNotThrow(() => assertBudgetChange(already, { ...already, title: 'diubah' }), 'an unrelated change on an over-cap campaign is allowed');
  assert.doesNotThrow(() => assertBudgetChange(already, campaign(already.budget, fees(5, 900_000))), 'lowering fees is allowed even while over the ceiling');
  assert.throws(() => assertBudgetChange(already, campaign(already.budget, fees(5, 1_100_000))), /melebihi plafon/);
  assert.throws(() => assertBudgetChange(ok, { ...ok, budget: { ...budget, capAmount: 20_000_000 } }), /melebihi plafon/, 'the ceiling cannot be lowered below what is agreed');
  assert.doesNotThrow(() => assertBudgetChange(ok, { ...ok, budget: { ...budget, capAmount: 30_000_000 } }));
  assert.throws(() => assertBudgetChange(ok, { ...ok, budget: undefined }), /tidak boleh dihapus/);
  assert.doesNotThrow(() => assertBudgetChange(campaign(budget, []), campaign(undefined, [])), 'a budget with nothing agreed can be removed');
});

test('repository: only the owning HQ sees and sets the budget, and the ceiling is enforced on fees', () => {
  let data: unknown;
  const repo = createCampaignRepository({ get<T>() { return structuredClone(data) as T; }, set(_key, next) { data = structuredClone(next); } });
  const id = 'campaign-demo-1', revision = () => repo.get(id, hq).revision ?? 0;
  repo.mutate(hq, id, row => ({ ...row, budget: { targetTalents: 2, capAmount: 1_000_000, clientRatePerTalent: 600_000 } }), revision());
  assert.equal(repo.get(id, hq).budget?.capAmount, 1_000_000);
  assert.equal(repo.get(id, creator).budget, undefined, 'the creator projection never carries the client budget or margin');
  assert.throws(() => repo.mutate(hq, id, row => ({ ...row, budget: { targetTalents: 0, capAmount: 1 } }), revision()), /talent target/);
  const ids = repo.get(id, hq).assignments.map(item => item.id);
  repo.updateAssignment(hq, id, ids[0], current => configureFinance(current, hq, { feeAmount: 600_000, marketingAmount: 0, productBenefitAmount: 0 }));
  assert.throws(() => repo.updateAssignment(hq, id, ids[1], current => configureFinance(current, hq, { feeAmount: 500_000, marketingAmount: 0, productBenefitAmount: 0 })), /melebihi plafon budget Rp1\.000\.000/);
  repo.updateAssignment(hq, id, ids[1], current => configureFinance(current, hq, { feeAmount: 400_000, marketingAmount: 0, productBenefitAmount: 0 }));
  assert.equal(budgetSummary(repo.get(id, hq))!.status, 'at_cap');
  assert.throws(() => repo.mutate(hq, id, row => ({ ...row, budget: { ...row.budget!, capAmount: 900_000 } }), revision()), /melebihi plafon/);
});

test('the trial API does not pretend to store a budget', () => {
  assert.throws(() => planCreateBody({ ...campaign({ targetTalents: 2, capAmount: 1_000_000 }, []) }), /Budget campaign belum didukung API/);
});

const withRate = (index: number) => assignment(index, 100_000, { marketing: 30_000 });
const kols = (count: number) => Array.from({ length: count }, (_, i) => withRate(i + 1));

test('admin fee per talent: Cece budget Rp4.000.000 already includes Rp30.000 per KOL (client note, 2 Dec 2026)', () => {
  const budget: CampaignBudget = { targetTalents: 25, capAmount: 4_000_000, adminFeePerTalent: 30_000, countMarketing: true };
  assert.doesNotThrow(() => assertBudget(budget));
  const full = budgetSummary(campaign(budget, kols(25)))!;
  assert.equal(full.handling, 750_000, '25 KOL x Rp30.000');
  assert.equal(full.pool, 3_250_000);
  assert.equal(full.committed, 25 * 130_000, 'fee Rp100.000 + marketing Rp30.000 per KOL');
  assert.equal(full.status, 'at_cap');
  assert.equal(budgetSummary(campaign(budget, kols(24)))!.remaining, 130_000);
  assert.equal(budgetSummary(campaign(budget, kols(26)))!.status, 'over', 'a 26th KOL no longer fits');
  assert.throws(() => assertBudgetChange(campaign(budget, kols(25)), campaign(budget, kols(26))), /anggaran KOL Rp3\.250\.000 setelah biaya penanganan Rp750\.000/);
  assert.equal(budgetSummary(campaign({ ...budget, adminFeePerTalent: 40_000, targetTalents: 20 }, []))!.handling, 800_000);
});

test('handling percent: a budget outside the usual campaign total pays 25-30% (client note, 2 Dec 2026)', () => {
  const budget: CampaignBudget = { targetTalents: 20, capAmount: 20_000_000, handlingPercent: 25 };
  const summary = budgetSummary(campaign(budget, []))!;
  assert.equal(summary.handling, 5_000_000);
  assert.equal(summary.pool, 15_000_000);
  for (const bad of [-1, 51, Number.NaN, '25' as never]) assert.throws(() => assertBudget({ ...budget, handlingPercent: bad }), /biaya penanganan/);
  assert.throws(() => assertBudget({ ...budget, adminFeePerTalent: 30_000 }), /bukan keduanya/);
  assert.throws(() => assertBudget({ ...budget, handlingPercent: undefined, adminFeePerTalent: -1 }), /Biaya administrasi/);
  const plain = budgetSummary(campaign({ targetTalents: 2, capAmount: 1_000_000 }, []))!;
  assert.equal(plain.handling, 0, 'a budget with neither setting behaves as before');
  assert.equal(plain.pool, 1_000_000);
});
