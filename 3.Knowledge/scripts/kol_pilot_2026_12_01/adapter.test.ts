// Run: node --experimental-strip-types --test 3.Knowledge/scripts/kol_pilot_2026_12_01/adapter.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { answersPayload, apiErrorMessage, applyBlockText, applicationStatusLabel, briefFromForm, catalogParams, deadlineLabel, deliverableLine, filtersToSearch, formatCount, formatDateId, formatIdr, questionKey, searchToFilters, validateAnswers, type FormField } from '../../../1.Frontend/HOTS/src/features/cineva-kol/kolPilotModel.ts';

test('catalog params drop blanks and unknown keys, trim, and clamp the limit like the server', () => {
  assert.deepEqual(catalogParams({ q: '  cimol  ', platform: '', niche: 'Foodies', limit: 999 }), { q: 'cimol', niche: 'Foodies', limit: 50 });
  assert.deepEqual(catalogParams({ limit: 0 }), { limit: 1 });
  assert.deepEqual(catalogParams({ limit: Number.NaN }), {});
  assert.deepEqual(catalogParams({ q: 'x'.repeat(300) } as never).q?.toString().length, 100);
  assert.deepEqual(catalogParams({ q: 'a', hacked: 'b' } as never, 'abc'), { q: 'a', cursor: 'abc' });
});

test('filters round-trip through the URL without the limit', () => {
  const search = filtersToSearch({ q: 'cimol bandung', niche: 'Foodies', limit: 10 });
  assert.equal(search, 'q=cimol+bandung&niche=Foodies');
  assert.deepEqual(searchToFilters(search), { q: 'cimol bandung', niche: 'Foodies' });
  assert.deepEqual(searchToFilters('platform=%20&foo=bar'), {});
});

test('rupiah formatting is lossless and rejects invalid amounts', () => {
  assert.equal(formatIdr(350000), 'Rp350.000');
  assert.equal(formatIdr(0), 'Rp0');
  assert.equal(formatIdr(1234567890), 'Rp1.234.567.890');
  for (const bad of [null, undefined, -1, 10.5, Number.NaN, Number.MAX_SAFE_INTEGER + 1]) assert.equal(formatIdr(bad as never), '-');
});

test('apply block explains the reason in words and stays silent when allowed', () => {
  assert.equal(applyBlockText({ can_apply: true, blocked_reason: null }), null);
  assert.match(applyBlockText({ can_apply: false, blocked_reason: 'ALREADY_APPLIED' })!, /sudah tercatat/);
  assert.match(applyBlockText({ can_apply: false, blocked_reason: 'DEADLINE_PASSED' })!, /Deadline/);
  assert.match(applyBlockText({ can_apply: false, blocked_reason: 'REJECTED' })!, /tidak dilanjutkan/);
  assert.equal(applicationStatusLabel('released'), 'Tidak dilanjutkan');
  assert.ok(applyBlockText({ can_apply: false, blocked_reason: null }));
});

test('status labels and error messages are actionable', () => {
  assert.equal(applicationStatusLabel('picked'), 'Slot dikonfirmasi');
  assert.equal(applicationStatusLabel('weird'), 'Status tidak dikenal');
  assert.match(apiErrorMessage(401), /Masuk kembali/);
  assert.equal(apiErrorMessage(409, 'Kuota sudah penuh.'), 'Kuota sudah penuh.');
  assert.match(apiErrorMessage(403), /izin/);
  assert.match(apiErrorMessage(503, 'secret stack'), /Server/);
  assert.ok(!apiErrorMessage(500, 'secret stack').includes('secret'));
  assert.match(apiErrorMessage(undefined), /koneksi/);
});

test('brief form converts to the server JSON and reports every missing field', () => {
  const ok = briefFromForm({ sow: ' 1x video visit ', deliverables: ['Draft', '', ' Reels '].join(String.fromCharCode(10)), fee: '350.000', terms: '', niches: 'Foodies, Foodies , Lifestyle' });
  assert.deepEqual(ok.errors, {});
  assert.deepEqual(ok.brief, { sow: '1x video visit', deliverables: ['Draft', 'Reels'], fee_idr: 350000, terms: '', niches: ['Foodies', 'Lifestyle'] });
  const bad = briefFromForm({ sow: ' ', deliverables: '\n', fee: '12,5', terms: '', niches: '' });
  assert.equal(bad.brief, null);
  assert.deepEqual(Object.keys(bad.errors).sort(), ['deliverables', 'fee', 'sow']);
  assert.ok(briefFromForm({ sow: 'x', deliverables: 'a', fee: '0', terms: '', niches: '' }).errors.fee);
  assert.ok(briefFromForm({ sow: 'x', deliverables: 'a', fee: '-5', terms: '', niches: '' }).errors.fee);
});

test('deadline label is relative, tolerant of bad input, and never negative', () => {
  const now = new Date('2026-12-01T00:00:00Z');
  assert.equal(deadlineLabel(null, now), 'Tanpa deadline');
  assert.equal(deadlineLabel('not a date', now), 'Tanpa deadline');
  assert.equal(deadlineLabel('2026-11-30T00:00:00Z', now), 'Deadline lewat');
  assert.equal(deadlineLabel('2026-12-01T00:00:00Z', now), 'Berakhir hari ini');
  assert.equal(deadlineLabel('2026-12-04T00:00:00Z', now), 'Sisa 3 hari');
});

const FIELDS: FormField[] = [
  { key: 'visit_day', label: 'Hari kunjungan', type: 'select', required: true, options: ['Sabtu', 'Minggu'] },
  { key: 'people', label: 'Jumlah orang', type: 'number', required: true },
  { key: 'note', label: 'Catatan', type: 'textarea', required: false },
];

test('answers are validated like the server and only filled answers are sent', () => {
  assert.deepEqual(validateAnswers(FIELDS, {}), { visit_day: 'Wajib diisi.', people: 'Wajib diisi.' });
  assert.deepEqual(validateAnswers(FIELDS, { visit_day: 'Senin', people: 'banyak' }), { visit_day: 'Pilih salah satu opsi.', people: 'Isi dengan angka.' });
  assert.deepEqual(validateAnswers(FIELDS, { visit_day: 'Sabtu', people: '2', note: 'x'.repeat(1001) }), { note: 'Maksimal 1000 karakter.' });
  assert.deepEqual(validateAnswers(FIELDS, { visit_day: 'Sabtu', people: '2.5' }), {});
  assert.deepEqual(answersPayload(FIELDS, { visit_day: ' Sabtu ', people: '2', note: '   ' }), { visit_day: 'Sabtu', people: '2' });
});

test('question keys are stable, safe and unique', () => {
  const used = new Set<string>();
  assert.equal(questionKey('Hari kunjungan', used), 'hari_kunjungan');
  assert.equal(questionKey('Hari kunjungan', used), 'hari_kunjungan_2');
  assert.equal(questionKey('123 orang?', used), 'q_123_orang');
  assert.equal(questionKey('!!!', used), 'pertanyaan');
  assert.equal(questionKey('Ünïcode Köl', used), 'unicode_kol');
  assert.ok(questionKey('x'.repeat(200), used).length <= 40);
});

test('brief form builds questions and minimum followers, and explains mistakes', () => {
  const base = { sow: 'x', deliverables: 'a', fee: '1000', terms: '', niches: '' };
  const ok = briefFromForm({ ...base, minFollowers: '5.000', questions: [
    { label: 'Hari kunjungan', type: 'select', required: true, options: 'Sabtu, Minggu, Sabtu' },
    { label: 'Catatan', type: 'textarea', required: false, options: '' },
    { label: '', type: 'text', required: true, options: '' },
  ] });
  assert.deepEqual(ok.errors, {});
  assert.deepEqual(ok.brief?.form, [
    { key: 'hari_kunjungan', label: 'Hari kunjungan', type: 'select', required: true, options: ['Sabtu', 'Minggu'] },
    { key: 'catatan', label: 'Catatan', type: 'textarea', required: false },
  ]);
  assert.deepEqual(ok.brief?.requirements, { min_followers: 5000 });
  assert.equal(briefFromForm(base).brief?.form, undefined);
  assert.equal(briefFromForm(base).brief?.requirements, undefined);
  assert.match(briefFromForm({ ...base, questions: [{ label: 'Pilih', type: 'select', required: true, options: 'satu' }] }).errors.questions ?? '', /minimal dua opsi/);
  assert.match(briefFromForm({ ...base, questions: [{ label: '', type: 'text', required: true, options: 'x' }] }).errors.questions ?? '', /label wajib/);
  assert.ok(briefFromForm({ ...base, minFollowers: '12abc' }).errors.minFollowers);
  const many = Array.from({ length: 11 }, (_, i) => ({ label: `Q${i}`, type: 'text' as const, required: false, options: '' }));
  assert.match(briefFromForm({ ...base, questions: many }).errors.questions ?? '', /Maksimal 10/);
});

test('eligibility reasons name the platform and the numbers', () => {
  assert.equal(formatCount(12000), '12.000');
  assert.equal(formatCount(null), 'belum tercatat');
  assert.match(applyBlockText({ can_apply: false, blocked_reason: 'ACCOUNT_REQUIRED', platform: 'TikTok' })!, /Akun TikTok Anda belum terverifikasi/);
  const few = applyBlockText({ can_apply: false, blocked_reason: 'BELOW_MIN_FOLLOWERS', platform: 'TikTok', eligibility: { required: true, account: { platform: 'TikTok', username: '@k', followers: 150 }, min_followers: 5000 } })!;
  assert.match(few, /minimal 5\.000/);
  assert.match(few, /akun Anda 150/);
});

test('deliverable rows become a plan only when every row has a valid deadline', () => {
  const base = { sow: 'x', deliverables: '', fee: '1000', terms: '', niches: '' };
  const ok = briefFromForm({ ...base, deliverableRows: [{ title: ' Reels ', deadline: '2026-12-20', brandOwned: false }, { title: 'Checkout', deadline: '2026-12-21', brandOwned: true }, { title: '', deadline: '', brandOwned: false }] });
  assert.deepEqual(ok.errors, {});
  assert.deepEqual(ok.brief?.deliverables, ['Reels', 'Checkout']);
  assert.deepEqual(ok.brief?.deliverable_plan, [
    { title: 'Reels', deadline: '2026-12-20', output_owner: 'creator', posting_required: true },
    { title: 'Checkout', deadline: '2026-12-21', output_owner: 'brand', posting_required: false },
  ]);
  const plain = briefFromForm({ ...base, deliverableRows: [{ title: 'Reels', deadline: '', brandOwned: false }] });
  assert.deepEqual(plain.brief?.deliverables, ['Reels']);
  assert.equal(plain.brief?.deliverable_plan, undefined, 'without deadlines the list stays plain');
  assert.match(briefFromForm({ ...base, deliverableRows: [{ title: 'A', deadline: '2026-12-20', brandOwned: false }, { title: 'B', deadline: '', brandOwned: false }] }).errors.deliverables ?? '', /semua deliverable/);
  assert.match(briefFromForm({ ...base, deliverableRows: [{ title: 'A', deadline: '2026-13-45', brandOwned: false }] }).errors.deliverables ?? '', /valid/);
  assert.match(briefFromForm({ ...base, deliverableRows: [{ title: '', deadline: '2026-12-20', brandOwned: false }] }).errors.deliverables ?? '', /butuh judul/);
  assert.match(briefFromForm({ ...base, deliverableRows: [] }).errors.deliverables ?? '', /minimal satu/);
  const many = Array.from({ length: 21 }, (_, i) => ({ title: `T${i}`, deadline: '2026-12-20', brandOwned: false }));
  assert.match(briefFromForm({ ...base, deliverableRows: many }).errors.deliverables ?? '', /Maksimal 20/);
});

test('dates and deliverable lines read naturally for the KOL', () => {
  assert.equal(formatDateId('2026-12-10'), '10 Des 2026');
  assert.equal(formatDateId('2026-01-05'), '5 Jan 2026');
  assert.equal(formatDateId('besok'), 'besok');
  assert.equal(formatDateId('2026-13-01'), '2026-13-01');
  assert.equal(deliverableLine({ title: 'Reels', deadline: '2026-12-10', output_owner: 'creator', posting_required: true }), 'Reels · tenggat 10 Des 2026');
  assert.equal(deliverableLine({ title: 'Checkout', deadline: '2026-12-10', output_owner: 'brand', posting_required: false }), 'Checkout · tenggat 10 Des 2026 · output brand, tanpa posting');
});
