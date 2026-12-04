import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeCreator, assertThresholds, DEFAULT_GRADE_THRESHOLDS } from '../../../1.Frontend/HOTS/src/features/cineva-campaigns/creatorGrade';

test('grade boundaries follow the approved table and are inclusive at the lower edge', () => {
  const grade = (er: number) => gradeCreator([er]).grade;
  assert.deepEqual([7, 6.99, 5, 4.99, 3, 2.99, 0].map(grade), ['Premium', 'A', 'A', 'B', 'B', 'C', 'C']);
  assert.equal(gradeCreator([0.5]).low, true);
  assert.equal(gradeCreator([1]).low, false);
});

test('grade uses the mean of the latest 10 posts and flags fewer than 10 as insufficient', () => {
  const full = gradeCreator([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 0, 0]);
  assert.equal(full.posts, 10, 'older posts beyond the window are ignored');
  assert.equal(full.grade, 'Premium');
  assert.equal(full.insufficientData, false);
  const few = gradeCreator([4, 6]);
  assert.equal(few.er, 5);
  assert.equal(few.grade, 'A');
  assert.equal(few.insufficientData, true);
});

test('missing or invalid ER is dropped, never counted as zero', () => {
  assert.deepEqual(gradeCreator([null, undefined, Number.NaN, -1]), { grade: null, er: null, posts: 0, insufficientData: true, low: false });
  assert.equal(gradeCreator([null, 8]).er, 8);
});

test('thresholds can be changed by an admin but must descend', () => {
  assert.equal(gradeCreator([4], { premium: 20, a: 7, b: 4, low: 1 }).grade, 'B');
  assert.throws(() => assertThresholds({ premium: 3, a: 5, b: 3, low: 1 }), /menurun/);
  assert.throws(() => assertThresholds({ ...DEFAULT_GRADE_THRESHOLDS, a: -1 }), /non-negatif/);
});
