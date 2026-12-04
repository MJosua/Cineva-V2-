import test from 'node:test';
import assert from 'node:assert/strict';
import type { Actor } from '../../../1.Frontend/HOTS/src/features/cineva-inquiries/domain';
import type { Campaign, TalentAssignment } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/model';
import { submitDraft } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/execution';
import { assertStageWindowGate, creatorActionsOf } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/stageGate';
import { createCampaignRepository } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/repository';
import { addDays } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/stages';

const creator: Actor = { id: 'creator-1', product: 'creator' }, hq: Actor = { id: 'hq-1', product: 'hq' };
const base = (): TalentAssignment => ({ id: 'a1', creatorId: creator.id, creatorName: 'Kreator', batchId: 'b', socialProfiles: [], deliverables: [
  { id: 'post', title: 'Reels', platform: 'Instagram', deadline: '2026-11-30', postingRequired: true, outputOwner: 'creator' }] });
const drafted = () => submitDraft(base(), creator, 'post', { url: 'https://example.test/d', note: '' }, 0, '2026-11-10T03:00:00Z');
const campaign = (plan: Campaign['stagePlan']): Campaign => ({ id: 'c', ownerId: hq.id, title: 'T', brand: 'B', brief: 'b', objective: 'o', audience: 'a', messaging: 'm', milestones: [], batches: [{ id: 'b', name: 'B' }], products: [], assignments: [base()], ...(plan ? { stagePlan: plan } : {}) });
// IC 100 pattern from 2026-11-01: listing 1, info 2, checkout 3-4, drafting 5-14, posting 15-16, insight 17-23.
const plan = { templateId: 'kol-produk-ic100', startDate: '2026-11-01', holidays: [], extensions: [] };

test('a draft submit is detected as the draft action', () => {
  assert.deepEqual(creatorActionsOf(base(), drafted()), ['draft']);
  assert.deepEqual(creatorActionsOf(base(), base()), []);
});

test('creator actions are open inside the stage window and locked after it closes', () => {
  const c = campaign(plan);
  assert.doesNotThrow(() => assertStageWindowGate(base(), drafted(), c, creator, '2026-11-10'));
  assert.doesNotThrow(() => assertStageWindowGate(base(), drafted(), c, creator, '2026-11-14'), 'the last day is still open');
  assert.throws(() => assertStageWindowGate(base(), drafted(), c, creator, '2026-11-15'), /sudah ditutup \(batas 2026-11-14\)/);
  assert.throws(() => assertStageWindowGate(base(), drafted(), c, creator, '2026-11-04'), /baru dibuka 2026-11-05/);
});

test('only the PIC reopening (with client approval) lets a creator act after closing', () => {
  const reopen = { stageKey: 'drafting', until: '2026-11-16', openedBy: 'pic_campaign' as const, clientApproved: true as const, reason: 'Kreator sakit, ada surat dokter' };
  const c = campaign({ ...plan, reopens: [reopen] });
  assert.doesNotThrow(() => assertStageWindowGate(base(), drafted(), c, creator, '2026-11-16'));
  assert.throws(() => assertStageWindowGate(base(), drafted(), c, creator, '2026-11-17'), /sudah ditutup/);
});

test('HQ, campaigns without a plan, and unmapped templates are never locked', () => {
  assert.doesNotThrow(() => assertStageWindowGate(base(), drafted(), campaign(plan), hq, '2026-12-30'));
  assert.doesNotThrow(() => assertStageWindowGate(base(), drafted(), campaign(undefined), creator, '2026-12-30'));
  assert.doesNotThrow(() => assertStageWindowGate(base(), drafted(), campaign({ templateId: 'non-barang-30', startDate: '2026-11-01', holidays: [], extensions: [] }), creator, '2026-12-30'));
});

test('repository enforces the window on a real creator submit', () => {
  let data: unknown;
  const repo = createCampaignRepository({ get<T>() { return structuredClone(data) as T; }, set(_key, next) { data = structuredClone(next); } });
  const id = 'campaign-demo-1', today = new Date().toISOString().slice(0, 10);
  const rows = repo.get(id, hq).assignments;
  const own = rows.find(item => item.creatorId === creator.id) ?? rows[0];
  const as: Actor = { id: own.creatorId, product: 'creator' };
  const draft = (row: TalentAssignment) => submitDraft(row, as, row.deliverables[0].id, { url: 'https://example.test/d', note: '' }, row.execution?.revision ?? 0);
  const setPlan = (startDate: string) => repo.mutate(hq, id, row => ({ ...row, stagePlan: { templateId: 'kol-produk-ic100', startDate, holidays: [], extensions: [] } }), repo.get(id, hq).revision ?? 0);
  setPlan(addDays(today, -60));
  assert.throws(() => repo.updateAssignment(as, id, own.id, draft), /sudah ditutup/);
  setPlan(addDays(today, -6)); // drafting runs from start+4 through start+13, so today is inside it
  assert.doesNotThrow(() => repo.updateAssignment(as, id, own.id, draft));
});
