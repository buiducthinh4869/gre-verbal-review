// Kiểm tra dữ liệu bài giảng Reading: đủ 13 dạng khớp với dạng câu luyện tập, câu làm thử hợp lệ.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RC_GROUPS, RC_LESSONS, RC_CHEAT, WRONG, lessonById } from '../assets/rclessons.js';
import { TASK_ORDER } from '../assets/rcpractice.js';

test('13 dạng, mỗi dạng một bài, khớp TASK_ORDER và được đánh số 1–13', () => {
  const dang = RC_LESSONS.filter((l) => /^\d+$/.test(l.n));
  assert.equal(dang.length, 13);
  assert.deepEqual(dang.map((l) => l.n), Array.from({ length: 13 }, (_, i) => String(i + 1)));
  assert.deepEqual([...dang.map((l) => l.task)].sort(), [...TASK_ORDER].sort());
  assert.equal(RC_CHEAT.length, 13);
});

test('id duy nhất, nhóm hợp lệ, tra được theo id', () => {
  const ids = RC_LESSONS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const gs = new Set(RC_GROUPS.map((g) => g.id));
  RC_LESSONS.forEach((l) => { assert.ok(gs.has(l.group), l.id); assert.equal(lessonById(l.id), l); });
  assert.equal(lessonById('khong-co'), null);
});

test('bài giảng có đủ phần, câu làm thử hợp lệ', () => {
  RC_LESSONS.filter((l) => !l.cheat).forEach((l) => {
    assert.ok(l.title && l.summary && l.idea.length && l.traps.length && l.steps.length, l.id);
    const ex = l.ex;
    if (!ex) return;
    const n = ex.kind === 'sentence' ? ex.passage.flat().length : ex.options.length;
    if (ex.kind !== 'sentence') assert.equal(n, 5, l.id + ': 5 phương án');
    assert.ok(Number.isInteger(ex.answer) && ex.answer >= 0 && ex.answer < n, l.id + ': đáp án trong phạm vi');
    assert.equal(ex.why.length, n, l.id + ': mỗi phương án một lời giải thích');
    ex.why.forEach(([w, t], i) => {
      assert.ok(WRONG[w], l.id + ': nhãn ' + w);
      assert.equal(w === 'ok', i === ex.answer, l.id + ': chỉ đáp án mang nhãn Đúng');
      assert.ok(t.length > 5);
    });
  });
});

test('phần in đậm chỉ có ở dạng In đậm', () => {
  RC_LESSONS.filter((l) => l.ex).forEach((l) => {
    const bold = l.ex.passage.flat().some((s) => s.includes('**'));
    assert.equal(bold, l.id === 'boldface', l.id);
  });
});
