#!/usr/bin/env node
/**
 * check-hard.js: kiểm tra data/m2w-hard.json, dữ liệu cho Nghĩa → Từ chế độ Khó (chạy trong npm run check).
 * Lỗi (thoát mã 1):
 *  - từ hoặc phương án gần nghĩa không có trong data/clusters;
 *  - thiếu cue, thiếu lý do loại (why), dưới 2 hoặc trên 4 phương án gần nghĩa, phương án trùng hoặc là chính đáp án;
 *  - phương án gần nghĩa có nghĩa tiếng Việt giống hệt đáp án;
 *  - một cặp trong neverTogether (hai từ thay thế được cho nhau) xuất hiện như đáp án và phương án nhiễu của nhau;
 *  - hai phương án hiển thị cùng một chữ.
 * Chỉ cảnh báo: từ trong data/clusters chưa có mục (thẻ Khó của từ đó dùng phương án thường).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIndex } from '../assets/vocab.js';
import { validateHard } from '../assets/distractors.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const index = read('data/index.json');
const idx = buildIndex({ clusters: index.clusters.map((id) => read('data/clusters/' + id + '.json')) }, []);
const hard = read('data/m2w-hard.json');
const { errors, missing } = validateHard(hard, idx);

const n = Object.keys(hard.words || {}).length;
console.log(`m2w-hard: ${n} từ có dữ liệu Khó / ${idx.words.length} từ.`);
if (missing.length) console.log(`  Cảnh báo: ${missing.length} từ chưa có dữ liệu Khó (dùng phương án thường): ${missing.join(', ')}`);
if (errors.length) {
  console.log(`  ${errors.length} lỗi:`);
  errors.forEach((e) => console.log('  - ' + e));
  process.exitCode = 1;
}
