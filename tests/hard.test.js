// Nghĩa → Từ chế độ Khó: dữ liệu data/m2w-hard.json và cách chọn phương án (assets/distractors.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIndex } from '../assets/vocab.js';
import { pickHardOptions, hardEntry, hardWhy, validateHard, tooClose, HARD_OPTIONS } from '../assets/distractors.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const index = read('data/index.json');
const idx = buildIndex({ clusters: index.clusters.map((id) => read('data/clusters/' + id + '.json')) }, []);
const hard = read('data/m2w-hard.json');
let seed = 11;
const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

test('data/m2w-hard.json hợp lệ và phủ mọi từ', () => {
  const { errors, missing } = validateHard(hard, idx);
  assert.deepEqual(errors, []);
  assert.deepEqual(missing, []);
});

test('thẻ Khó: đủ 6 phương án, không trùng, có đáp án, phương án gần nghĩa lấy từ dữ liệu soạn sẵn', () => {
  idx.words.forEach((w) => {
    for (let k = 0; k < 5; k++) {
      const r = pickHardOptions(w, idx, hard, rng);
      assert.ok(r, w.id);
      assert.equal(r.options.length, HARD_OPTIONS, w.id);
      assert.equal(new Set(r.options).size, r.options.length, w.id + ': trùng id');
      assert.equal(new Set(r.options.map((id) => idx.byId[id].word.toLowerCase())).size, r.options.length, w.id + ': trùng chữ hiển thị');
      assert.equal(r.options[0], w.id);
      const allowed = new Set(hard.words[w.id].near.map((x) => x.id));
      r.near.forEach((id) => { assert.ok(allowed.has(id), w.id + ' › ' + id); assert.ok(hardWhy(w, idx, hard, id)); });
      assert.ok(r.near.length >= 2 && r.near.length <= 4, w.id);
      // phương án lấp chỗ: không quá gần nghĩa đáp án (như thẻ thường)
      r.far.forEach((id) => assert.ok(!tooClose(w, idx.byId[id]), w.id + ' › ' + id));
    }
  });
});

test('từ không có dữ liệu Khó (vd từ tự thêm): không dựng thẻ Khó', () => {
  const idx2 = buildIndex({ clusters: index.clusters.map((id) => read('data/clusters/' + id + '.json')) },
    [{ id: 'c_test', word: 'testword', pos: 'adj', meaning: 'thử', priority: 1 }]);
  assert.equal(hardEntry(idx2.byId.c_test, idx2, hard), null);
  assert.equal(pickHardOptions(idx2.byId.c_test, idx2, hard, rng), null);
  assert.equal(pickHardOptions(idx.byId.grudging, idx, null, rng), null);
});

test('validateHard bắt cặp thay thế được cho nhau, nghĩa giống hệt, thiếu lý do', () => {
  const bad = {
    schemaVersion: 1,
    neverTogether: [['venerate', 'revere']],
    words: {
      venerate: { cue: 'Tôn kính lâu dài, truyền thống', near: [{ id: 'revere', why: 'revere là tôn kính sâu' }, { id: 'lionize', why: '' }] }
    }
  };
  const { errors } = validateHard(bad, idx);
  assert.ok(errors.some((e) => e.includes('neverTogether')));
  assert.ok(errors.some((e) => e.includes('nghĩa giống hệt')));
  assert.ok(errors.some((e) => e.includes('thiếu lý do')));
});
