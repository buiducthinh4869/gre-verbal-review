// Từ → Nghĩa trắc nghiệm: phương án là nghĩa của các từ khác (assets/distractors.js › pickMeaningOptions).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { idx, seq } from './fixture.js';
import { pickMeaningOptions, hardEntry, tooClose, W2M_OPTIONS, W2M_NEAR_MAX } from '../assets/distractors.js';

const hard = JSON.parse(readFileSync(new URL('../data/m2w-hard.json', import.meta.url), 'utf8'));
const STOP = new Set(['không thể', 'làm cho', 'một cách', 'có thể', 'người khác', 'của người', 'quá mức', 'cho người',
  'không có', 'không đủ', 'rất nhiều', 'thường là', 'theo lối', 'đến mức', 'trước khi', 'khó chịu', 'sự thiếu', 'bị cho']);
const bigramsOf = (m) => { const t = m.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^\p{L}]+/u).filter(Boolean); const o = new Set();
  for (let i = 0; i + 1 < t.length; i++) { const b = t[i] + ' ' + t[i + 1]; if (!STOP.has(b)) o.add(b); } return o; };
const norm = (s) => String(s).toLowerCase().replace(/[.,;:!?()]/g, '').replace(/\s+/g, ' ').trim();

test('mọi từ: đủ 6 phương án, đáp án có mặt, không trùng nghĩa hiển thị, chỉ một nghĩa đúng', () => {
  idx.words.forEach((w) => {
    for (let seed = 1; seed <= 4; seed++) {
      const { options, near } = pickMeaningOptions(w, idx, hard, seq(seed));
      assert.equal(options.length, W2M_OPTIONS, w.id);
      assert.equal(options[0], w.id);
      assert.equal(new Set(options).size, options.length, w.id);
      assert.equal(new Set(options.map((id) => norm(idx.byId[id].meaning))).size, options.length, w.id + ': trùng nghĩa');
      assert.ok(near.length <= W2M_NEAR_MAX);
      // hai phương án sai không chung cụm nghĩa
      const wrong = options.slice(1).map((id) => idx.byId[id]);
      for (let i = 0; i < wrong.length; i++) for (let j = i + 1; j < wrong.length; j++) {
        const bi = bigramsOf(wrong[i].meaning);
        assert.ok(![...bigramsOf(wrong[j].meaning)].some((x) => bi.has(x)), w.id + ': ' + wrong[i].id + ' / ' + wrong[j].id);
      }
      const e = hardEntry(w, idx, hard);
      const ok = new Set(e ? e.near.map((x) => x.id) : []);
      // phương án không soạn sẵn thì không được quá gần nghĩa đáp án
      options.slice(1).filter((id) => !ok.has(id)).forEach((id) => assert.ok(!tooClose(w, idx.byId[id]), w.id + ' › ' + id));
    }
  });
});

test('từ có dữ liệu Khó: luôn có nghĩa gần nghĩa làm bẫy, phần lớn thẻ có từ 2 trở lên', () => {
  let n = 0, two = 0;
  idx.words.filter((w) => hardEntry(w, idx, hard)).forEach((w) => {
    const { near } = pickMeaningOptions(w, idx, hard, seq(7));
    assert.ok(near.length >= 1, w.id);
    n++; if (near.length >= 2) two++;
  });
  assert.ok(two / n >= 0.9, two + '/' + n);
});
