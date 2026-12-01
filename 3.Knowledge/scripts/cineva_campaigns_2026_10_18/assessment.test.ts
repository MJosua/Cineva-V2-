import test from 'node:test';
import assert from 'node:assert/strict';
import { bandFor, buildAssessment, describe, formatNumber, goalProgress, histogram, interactions, percentile, postEngagementRate, type PostMetrics } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/assessment';
import { sampleBands, sampleGoals, samplePosts, sampleSheetEr } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/assessmentSample';

const close = (a: number | null, b: number, tolerance = 1e-6) => assert.ok(a !== null && Math.abs(a - b) <= tolerance, `${a} vs ${b}`);
const post = (patch: Partial<PostMetrics> = {}): PostMetrics => ({ creatorKey: 'a', creatorLabel: 'Kreator 01', live: true, likes: 10, comments: 2, shares: 1, saves: 1, reposts: 0, views: 200, ...patch });

test('ER is views-based and matches every ER cached in the reference sheet', () => {
  assert.equal(samplePosts.length, 20);
  samplePosts.forEach((item, index) => close(postEngagementRate(item), sampleSheetEr[index]));
  close(postEngagementRate(post()), 7); // (10 + 2 + 1 + 1 + 0) / 200 x 100
});

test('missing data is unavailable, never zero', () => {
  assert.equal(postEngagementRate(post({ views: 0 })), null);
  assert.equal(postEngagementRate(post({ views: null })), null);
  assert.equal(postEngagementRate(post({ saves: null })), null);
  assert.equal(interactions(post({ comments: null })), null);
  assert.equal(postEngagementRate(post({ likes: -1 })), null);
  assert.equal(postEngagementRate(post({ views: Number.NaN })), null);
  assert.equal(describe([]), null);
  assert.equal(describe([null, undefined, Number.NaN]), null);
});

test('descriptive statistics follow Excel/SPSS conventions', () => {
  const stats = describe([2, 4, 4, 4, 5, 5, 7, 9])!;
  assert.equal(stats.n, 8);
  close(stats.mean, 5);
  close(stats.median, 4.5);
  close(stats.sd, Math.sqrt(32 / 7)); // sample standard deviation (n - 1)
  assert.deepEqual([stats.min, stats.max, stats.q1, stats.q3], [2, 9, 4, 5.5]);
  assert.equal(describe([5])!.sd, null, 'one value has no sample deviation');
  close(percentile([1, 2, 3, 4], 0.5), 2.5);
  assert.throws(() => percentile([], 0.5));
  assert.deepEqual(describe([3, null, 1, 2])!.n, 3, 'null values are left out');
});

test('histogram uses fixed edges, includes the top edge in the last bin, and rejects bad edges', () => {
  const bins = histogram([0, 1, 5, 9.99, 10, 25, 44.4, 50], [0, 5, 10, 50]);
  assert.deepEqual(bins.map(bin => bin.count), [2, 2, 4]);
  assert.deepEqual(histogram([-1, 60], [0, 10, 50]).map(bin => bin.count), [0, 0], 'out-of-range values are not counted');
  assert.throws(() => histogram([1], [0]));
  assert.throws(() => histogram([1], [0, 5, 5]));
});

test('engagement bands exist only when the admin sets thresholds', () => {
  assert.equal(bandFor(11, undefined), null);
  assert.equal(bandFor(11, []), null);
  assert.equal(bandFor(null, sampleBands), null);
  assert.equal(bandFor(11.06, sampleBands), 'Awesome');
  assert.equal(bandFor(9.11, sampleBands), 'Baik');
  assert.equal(bandFor(1.24, sampleBands), 'Cukup');
  assert.equal(bandFor(1.24, [{ label: 'Baik', min: 3 }]), null, 'below every threshold stays uncategorised');
  assert.equal(bandFor(5, [{ label: 'Cukup', min: 0 }, { label: 'Awesome', min: 10 }, { label: 'Baik', min: 3 }]), 'Baik', 'order of the bands does not matter');
});

test('goal progress separates achieved, near, behind, and unavailable', () => {
  const goal = { id: 'g', metric: 'total_views' as const, target: 100 };
  assert.equal(goalProgress(goal, 100).status, 'achieved');
  assert.equal(goalProgress(goal, 250).status, 'achieved');
  assert.equal(goalProgress(goal, 75).status, 'near');
  assert.equal(goalProgress(goal, 74.9).status, 'behind');
  assert.equal(goalProgress(goal, 0).status, 'behind');
  assert.deepEqual(goalProgress(goal, null), { goal, actual: null, ratio: null, status: 'unavailable' });
  assert.equal(goalProgress(goal, 80, 0.9).status, 'behind', 'the near threshold is a parameter');
  assert.throws(() => goalProgress({ ...goal, target: 0 }, 1));
  assert.throws(() => goalProgress({ ...goal, target: Number.NaN }, 1));
});

test('assessment over the reference posts: totals, goals, bands, and unavailable counts', () => {
  const report = buildAssessment(samplePosts, sampleGoals, sampleBands);
  assert.equal(report.totals.postsLive, 20);
  assert.equal(report.totals.creators, 20);
  assert.equal(report.totals.views, samplePosts.reduce((sum, item) => sum + (item.views ?? 0), 0));
  close(report.er!.mean, sampleSheetEr.reduce((sum, value) => sum + value, 0) / 20);
  const byId = Object.fromEntries(report.goals.map(result => [result.goal.id, result]));
  assert.equal(byId['g-posts'].status, 'near', '20 of 24 posts is 83%');
  assert.equal(byId['g-done'].status, 'achieved');
  assert.equal(byId['g-views'].actual, report.totals.views);
  assert.equal(byId['g-views'].status, 'behind', 'about 11k views against the example target of 15k');
  assert.deepEqual(report.bandCounts, [{ label: 'Awesome', count: 5 }, { label: 'Baik', count: 14 }, { label: 'Cukup', count: 1 }, { label: 'Di bawah ambang', count: 0 }]);
  assert.deepEqual(report.unavailable, { er: 0, views: 0 });
  assert.equal(buildAssessment(samplePosts, sampleGoals).bandCounts, null, 'no thresholds, no categories');
});

test('assessment keeps incomplete posts out of the statistics and says so', () => {
  const report = buildAssessment([post({ creatorKey: 'a' }), post({ creatorKey: 'b', views: 0 }), post({ creatorKey: 'c', live: false, saves: null })], [
    { id: 'er', metric: 'avg_er', target: 5 }, { id: 'done', metric: 'creators_completed', target: 3 }, { id: 'live', metric: 'posts_live', target: 3 }, { id: 'none', metric: 'median_er', target: 1 },
  ]);
  assert.equal(report.er!.n, 1);
  assert.deepEqual(report.unavailable, { er: 2, views: 0 }, 'zero views is a real value, only its ER is unavailable');
  assert.equal(report.goals.find(result => result.goal.id === 'done')!.actual, 1, 'only a live post with a readable ER counts as completed');
  assert.equal(report.goals.find(result => result.goal.id === 'live')!.actual, 2);
  const empty = buildAssessment([], [{ id: 'v', metric: 'total_views', target: 10 }, { id: 'p', metric: 'posts_live', target: 10 }]);
  assert.equal(empty.goals[0].status, 'unavailable', 'no data is unavailable, not zero');
  assert.equal(empty.goals[1].actual, 0, 'a count of posts is a real zero');
  assert.equal(empty.er, null);
});

test('numbers use Indonesian formatting and never print NaN', () => {
  assert.equal(formatNumber(11064.5678), '11.064,57');
  assert.equal(formatNumber(7, 0), '7');
  assert.equal(formatNumber(0.5, 1), '0,5');
  for (const bad of [null, undefined, Number.NaN, Infinity]) assert.equal(formatNumber(bad as never), 'belum tersedia');
});
