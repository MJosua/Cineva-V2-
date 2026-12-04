import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdminApprovalEvents,
  buildIcsCalendar,
  buildKolCalendarEvents,
  escapeIcsText,
  foldIcsLine,
} from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/ics.ts';

describe('Cineva ICS calendar generator (RFC 5545)', () => {
  it('generates valid CRLF VCALENDAR with exclusive DTEND for multi-day events and VALARM', () => {
    const ics = buildIcsCalendar(
      [{
        uid: 'cineva-test-1@cineva.local',
        summary: 'Drafting; Reels, Brand\\X',
        description: 'Baris 1\nBaris 2',
        startDate: '2026-12-01',
        endDate: '2026-12-05',
        alarmBeforeDays: 1,
        categories: ['Cineva', 'KOL Task'],
      }],
      { name: 'Jadwal Cineva', dtStamp: '20261201T000000Z' },
    );

    assert.ok(ics.includes('\r\n'), 'uses CRLF line endings');
    assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
    assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
    assert.ok(ics.includes('X-WR-TIMEZONE:Asia/Jakarta\r\n'));
    assert.ok(ics.includes('DTSTART;VALUE=DATE:20261201\r\n'));
    assert.ok(ics.includes('DTEND;VALUE=DATE:20261206\r\n'), 'DTEND is exclusive (+1 day)');
    assert.ok(ics.includes('SUMMARY:Drafting\\; Reels\\, Brand\\\\X\r\n'));
    assert.ok(ics.includes('DESCRIPTION:Baris 1\\nBaris 2\r\n'));
    assert.ok(ics.includes('TRIGGER:-P1D\r\n'));
  });

  it('folds lines longer than 75 octets and escapes special characters', () => {
    assert.equal(escapeIcsText('A,B;C\\D\nE'), 'A\\,B\\;C\\\\D\\nE');
    const long = 'SUMMARY:' + 'A'.repeat(120);
    const folded = foldIcsLine(long);
    const parts = folded.split('\r\n');
    assert.ok(parts.length >= 2);
    assert.ok(parts[0].length <= 75);
    assert.ok(parts[1].startsWith(' '));
  });

  it('builds multi-task KOL events across campaigns and excludes brand-owned outputs', () => {
    const events = buildKolCalendarEvents([
      {
        id: 'pickup-1',
        campaignId: 'job-1',
        campaignTitle: 'Visit Cimol Bandung',
        brand: 'Cimol',
        creatorName: 'KOL Satu',
        stagePlan: { templateId: 'kol-produk-ic100', startDate: '2026-12-01', holidays: [], extensions: [] },
        deliverables: [
          { id: 'd1', title: 'Reels Visit', platform: 'TikTok', deadline: '2026-12-12', postingRequired: true, outputOwner: 'creator', status: 'not_submitted' },
          { id: 'd2', title: 'Checkout produk', platform: 'TikTok', deadline: '2026-12-12', postingRequired: false, outputOwner: 'brand' },
        ],
      },
      {
        id: 'pickup-2',
        campaignId: 'job-2',
        campaignTitle: 'Campaign Kopi',
        brand: 'Kopi',
        creatorName: 'KOL Satu',
        deliverables: [
          { id: 'd3', title: 'Story IG', platform: 'Instagram', deadline: '2026-12-15', postingRequired: true, outputOwner: 'creator', status: 'submitted' },
        ],
      },
    ]);

    assert.equal(events.length, 3, '2 creator deliverables + 1 posting window from stagePlan; brand output excluded');
    assert.ok(events.every(e => !e.summary.includes('Checkout produk')));
    const reels = events.find(e => e.uid.includes('pickup-1-d1') && !e.uid.includes('post'));
    assert.ok(reels);
    assert.equal(reels.startDate, '2026-12-05', 'starts at Drafting stage start');
    assert.equal(reels.endDate, '2026-12-12', 'ends at deliverable deadline');
    const postWindow = events.find(e => e.uid.includes('kol-post'));
    assert.ok(postWindow);
    assert.equal(postWindow.startDate, '2026-12-15');
    assert.equal(postWindow.endDate, '2026-12-16');
  });

  it('builds Admin approval events in aggregated mode (multi-day + multi-task) and per_task mode', () => {
    const input = [{
      campaignId: 'job-1',
      campaignTitle: 'Visit Cimol Bandung',
      brand: 'Cimol',
      stagePlan: {
        templateId: 'reguler-bulanan',
        startDate: '2026-12-01',
        holidays: [],
        extensions: [{ stageKey: 'konten', days: 2, reason: 'Sakit', proof: { kind: 'text' as const, text: 'Surat dokter' } }],
      },
      assignments: [
        { id: 'a1', creatorName: 'KOL Satu', deliverables: [{ id: 'd1', title: 'Reels 1', platform: 'TikTok', deadline: '2026-12-18', outputOwner: 'creator' as const, status: 'submitted' }] },
        { id: 'a2', creatorName: 'KOL Dua', deliverables: [{ id: 'd2', title: 'Reels 2', platform: 'Instagram', deadline: '2026-12-20', outputOwner: 'creator' as const, status: 'approved' }] },
      ],
    }];

    const aggregated = buildAdminApprovalEvents(input, { mode: 'aggregated' });
    assert.equal(aggregated.length, 4, 'one aggregated event per stage in reguler-bulanan');
    const konten = aggregated.find(e => e.uid.includes('-konten@'));
    assert.ok(konten);
    assert.equal(konten.startDate, '2026-12-15');
    assert.equal(konten.endDate, '2026-12-20', 'includes 2-day extension');
    assert.ok(konten.summary.includes('1/2 task aktif'));
    assert.ok(konten.description?.includes('KOL Satu'));
    assert.ok(konten.description?.includes('KOL Dua'));

    const perTask = buildAdminApprovalEvents(input, { mode: 'per_task' });
    assert.equal(perTask.length, 2, 'one event per creator deliverable');
    assert.ok(perTask[0].summary.includes('KOL Satu'));
    assert.ok(perTask[1].summary.includes('KOL Dua'));
  });

  it('handles Admin aggregated mode without stagePlan by spanning min..max task deadlines', () => {
    const events = buildAdminApprovalEvents([{
      campaignId: 'job-9',
      campaignTitle: 'Flash Promo',
      assignments: [
        { id: 'a1', creatorName: 'KOL A', deliverables: [{ id: 'd1', title: 'Video A', platform: 'TikTok', deadline: '2026-12-10', outputOwner: 'creator', status: 'submitted' }] },
        { id: 'a2', creatorName: 'KOL B', deliverables: [{ id: 'd2', title: 'Video B', platform: 'TikTok', deadline: '2026-12-14', outputOwner: 'creator', status: 'not_submitted' }] },
      ],
    }]);
    assert.equal(events.length, 1);
    assert.equal(events[0].startDate, '2026-12-10');
    assert.equal(events[0].endDate, '2026-12-14');
    assert.ok(events[0].summary.includes('2/2 task'));
  });

  it('rejects invalid dates and deduplicates identical UIDs', () => {
    assert.throws(() => buildIcsCalendar([{ uid: 'u1', summary: 'Bad', startDate: '2026-02-30' }]));
    assert.throws(() => buildIcsCalendar([{ uid: 'u1', summary: 'Bad', startDate: '2026-12-10', endDate: '2026-12-09' }]));
    const ics = buildIcsCalendar([
      { uid: 'dup@cineva.local', summary: 'First', startDate: '2026-12-10' },
      { uid: 'dup@cineva.local', summary: 'Second', startDate: '2026-12-11' },
    ], { dtStamp: '20261201T000000Z' });
    assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 1);
  });
});
