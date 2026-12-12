/**
 * distractors.js: sinh phương án nhiễu cho bài Nghĩa → Từ.
 * Phương án sai phải cùng hướng nghĩa nhưng sai sắc thái hoặc mức độ, như cách GRE bẫy.
 * Thuần JavaScript, test bằng node (tests/distractors.test.js).
 */
import { shuffle } from './srs.js';
import { groupDirection, directionsMatch } from './vocab.js';

const lc = (s) => String(s || '').toLowerCase().trim();
const normMeaning = (s) => lc(s).replace(/[.,;:!?()]/g, '').replace(/\s+/g, ' ');

/** Hai từ cùng dòng từ (laud / laudable, qualified / unqualified): không dùng làm nhiễu cho nhau. */
export function sameFamily(a, b) {
  for (const x of a.forms) {
    for (const y of b.forms) {
      if (x.length < 4 || y.length < 4) continue;
      const short = x.length <= y.length ? x : y, long = x.length <= y.length ? y : x;
      if (long.indexOf(short) === 0) return true;
      if (short.length >= 6 && long.includes(short)) return true;
      let k = 0;
      while (k < x.length && k < y.length && x[k] === y[k]) k++;
      if (k >= 6) return true;
    }
  }
  return false;
}

/* ---------------- Hai từ quá gần nghĩa (không được làm phương án nhiễu cho nhau) ---------------- */

// cụm hai âm tiết chỉ mang chức năng ngữ pháp: trùng các cụm này không có nghĩa là trùng nghĩa
const STOP_BIGRAMS = new Set(['không thể', 'làm cho', 'một cách', 'có thể', 'người khác', 'của người', 'quá mức', 'cho người',
  'không có', 'không đủ', 'rất nhiều', 'thường là', 'theo lối', 'đến mức', 'trước khi', 'khó chịu', 'sự thiếu', 'bị cho']);
function bigrams(meaning) {
  const toks = lc(meaning).replace(/\([^)]*\)/g, ' ').split(/[^\p{L}]+/u).filter(Boolean);
  const out = new Set();
  for (let i = 0; i + 1 < toks.length; i++) { const b = toks[i] + ' ' + toks[i + 1]; if (!STOP_BIGRAMS.has(b)) out.add(b); }
  return out;
}

/**
 * Hai từ quá gần nghĩa để cùng xuất hiện như "một đúng, một sai" trong câu Nghĩa → Từ:
 *  - nghĩa giống hệt; hoặc
 *  - cùng nhóm, trừ khi nhóm là thang và hai từ cách nhau từ 2 mức trở lên (khác mức rõ); hoặc
 *  - nghĩa tiếng Việt chung một cụm hai âm tiết có nội dung (vd "đả kích", "lên án", "ca ngợi").
 * loose = true dùng cho câu TC/SE (ngữ cảnh câu đã phân biệt các từ khác loại trong một nhóm).
 */
export function tooClose(a, b, loose) {
  if (!a || !b || a.id === b.id) return true;
  if (normMeaning(a.meaning) === normMeaning(b.meaning)) return true;
  // loose (soát câu TC/SE, có ngữ cảnh câu): trong cùng nhóm chỉ coi là quá gần khi cùng mức của một thang
  if (a.group === b.group && (loose ? (a.level && a.level === b.level) : !(a.level && b.level && Math.abs(a.level - b.level) >= 2))) return true;
  const ba = bigrams(a.meaning);
  for (const x of bigrams(b.meaning)) if (ba.has(x)) return true;
  return false;
}

const posSet = (p) => lc(p).split('/').map((x) => x.trim());
const posCompatible = (a, b) => { const sb = posSet(b.pos); return posSet(a.pos).some((x) => sb.includes(x)); };

/**
 * Chọn n phương án nhiễu theo thứ tự:
 *  1. confusables của từ đúng (rồi các từ coi từ đúng là confusable), kể cả từ ở cụm khác
 *  2. cùng nhóm, level gần nhất
 *  3. cùng cụm, cùng hướng nghĩa ("direction" của nhóm; nhóm neutral hợp với mọi hướng)
 *  4. cùng hướng nghĩa ở cụm khác
 *  5. còn thiếu mới lấy từ khác hướng
 * Ở bậc 2–5 ưu tiên từ cùng loại từ. Loại trừ ở mọi bậc: từ quá gần nghĩa (tooClose: cùng mức trong thang,
 * cùng nhóm không phải thang, nghĩa chung cụm từ); cùng dòng từ
 * (trừ khi dữ liệu ghi rõ là confusable). Không lặp phương án.
 */
export function pickDistractors(word, idx, n = 3, rng = Math.random) {
  const out = [];
  const used = new Set([word.id]);
  const wDir = groupDirection(idx.groupById[word.group]);
  const dirOf = (c) => groupDirection(idx.groupById[c.group]);
  const sameDir = (c) => directionsMatch(wDir, dirOf(c));

  const accept = (c, allowFamily) => {
    if (!c || used.has(c.id) || out.length >= n) return;
    if (tooClose(word, c)) return;
    if (!allowFamily && sameFamily(word, c)) return;
    used.add(c.id);
    out.push(c.id);
  };
  const tier = (cands, keyFn) => {
    const list = shuffle(cands, rng).map((c, i) => ({ c, i, k: keyFn(c) }));
    list.sort((a, b) => {
      for (let t = 0; t < a.k.length; t++) if (a.k[t] !== b.k[t]) return a.k[t] - b.k[t];
      return a.i - b.i;
    });
    list.forEach((x) => accept(x.c, false));
  };
  const posKey = (c) => (posCompatible(word, c) ? 0 : 1);
  const others = idx.words.filter((c) => c.id !== word.id);

  // 1. confusables (được phép trỏ sang cụm khác)
  word.confusables.forEach((id) => accept(idx.byId[id], true));
  (idx.reverseConf[word.id] || []).forEach((id) => accept(idx.byId[id], true));

  // 2. cùng nhóm, level gần nhất
  tier(others.filter((c) => c.group === word.group), (c) => {
    const d = word.level && c.level ? Math.abs(word.level - c.level) : 9;
    return [d, posKey(c)];
  });

  // 3. cùng cụm, cùng hướng (từ chưa rõ hướng, vd Từ tự thêm: cùng cụm)
  tier(others.filter((c) => c.clusterId === word.clusterId && (!wDir || sameDir(c))), (c) => [posKey(c)]);

  // 4. cùng hướng ở cụm khác
  if (wDir) tier(others.filter((c) => c.clusterId !== word.clusterId && sameDir(c)), (c) => [dirOf(c) === wDir ? 0 : 1, posKey(c)]);

  // 5. còn thiếu: phần còn lại, cùng cụm trước
  tier(others, (c) => [c.clusterId === word.clusterId ? 0 : 1, posKey(c)]);

  // Bất đắc dĩ: nới điều kiện cùng dòng từ
  if (out.length < n) idx.words.forEach((c) => accept(c, true));
  // tooClose không bao giờ được nới: thiếu thì trả ít phương án hơn
  return out;
}

/* ---------------- Nghĩa → Từ chế độ Khó (data/m2w-hard.json) ---------------- */

/** Số phương án gần nghĩa tối đa và tổng số phương án của thẻ Khó. */
export const HARD_NEAR_MAX = 4;
export const HARD_OPTIONS = 6;

/** Mục Khó của một từ ({cue, near: [{id, why}]}), chỉ giữ phương án gần nghĩa còn tồn tại; null nếu không dùng được. */
export function hardEntry(word, idx, hard) {
  const e = hard && hard.words && word ? hard.words[word.id] : null;
  if (!e || !e.cue) return null;
  const near = (e.near || []).filter((x) => x && x.id !== word.id && idx.byId[x.id] && x.why);
  return near.length >= 2 ? { cue: e.cue, near } : null;
}

/**
 * Phương án cho thẻ Khó: đáp án + tối đa 4 phương án gần nghĩa (soạn sẵn, mỗi cái có lý do bị loại theo cue)
 * + phương án thường (pickDistractors, không quá gần nghĩa đáp án) cho đủ 6.
 * Trả về {options (chưa xáo), near: [id], far: [id]}; null nếu từ chưa có dữ liệu Khó.
 */
export function pickHardOptions(word, idx, hard, rng = Math.random) {
  const e = hardEntry(word, idx, hard);
  if (!e) return null;
  const near = shuffle(e.near.map((x) => x.id), rng).slice(0, HARD_NEAR_MAX);
  const taken = new Set([word.id].concat(near));
  const shown = new Set([word.id].concat(near).map((id) => lc(idx.byId[id].word)));
  const far = [];
  const want = HARD_OPTIONS - 1 - near.length;
  // lấy dư rồi lọc: bỏ từ đã là phương án gần nghĩa hoặc hiện cùng chữ
  for (const id of pickDistractors(word, idx, want + near.length + 2, rng)) {
    if (far.length >= want) break;
    const w = idx.byId[id];
    if (taken.has(id) || shown.has(lc(w.word))) continue;
    taken.add(id); shown.add(lc(w.word)); far.push(id);
  }
  return { options: [word.id].concat(near, far), near, far };
}

/** Lý do loại một phương án gần nghĩa ('' nếu không có). */
export function hardWhy(word, idx, hard, id) {
  const e = hardEntry(word, idx, hard);
  const x = e && e.near.find((n) => n.id === id);
  return x ? x.why : '';
}

/** Kiểm tra data/m2w-hard.json (dùng ở scripts/check-hard.js và test). Trả về {errors, missing}. */
export function validateHard(hard, idx) {
  const errors = [], err = (m) => errors.push(m);
  if (!hard || hard.schemaVersion !== 1) err('schemaVersion phải là 1');
  const words = (hard && hard.words) || {};
  const never = new Set();
  ((hard && hard.neverTogether) || []).forEach((p, i) => {
    if (!Array.isArray(p) || p.length !== 2) { err(`neverTogether[${i}]: phải là cặp hai id`); return; }
    p.forEach((id) => { if (!idx.byId[id]) err(`neverTogether[${i}]: không có từ "${id}"`); });
    never.add(p[0] + '|' + p[1]); never.add(p[1] + '|' + p[0]);
  });
  Object.keys(words).forEach((id) => {
    const e = words[id], w = idx.byId[id];
    if (!w) { err(`${id}: không có trong data/clusters`); return; }
    if (!e || typeof e.cue !== 'string' || e.cue.trim().length < 8) err(`${id}: thiếu "cue" (gợi ý phân biệt)`);
    const near = Array.isArray(e && e.near) ? e.near : [];
    if (near.length < 2 || near.length > HARD_NEAR_MAX) err(`${id}: cần 2–${HARD_NEAR_MAX} phương án gần nghĩa (đang có ${near.length})`);
    const seen = new Set([lc(w.word)]);
    near.forEach((x) => {
      const n = x && idx.byId[x.id];
      if (!n) { err(`${id}: phương án "${x && x.id}" không có trong data/clusters`); return; }
      if (x.id === id) err(`${id}: phương án gần nghĩa trùng đáp án`);
      if (!x.why || String(x.why).trim().length < 8) err(`${id} › ${x.id}: thiếu lý do loại (why)`);
      if (normMeaning(n.meaning) === normMeaning(w.meaning)) err(`${id} › ${x.id}: nghĩa giống hệt đáp án`);
      if (never.has(id + '|' + x.id)) err(`${id} › ${x.id}: cặp thay thế được cho nhau (neverTogether)`);
      if (seen.has(lc(n.word))) err(`${id} › ${x.id}: hiển thị trùng chữ "${n.word}"`);
      seen.add(lc(n.word));
    });
  });
  const missing = idx.words.filter((w) => !w.custom && !words[w.id]).map((w) => w.id);
  return { errors, missing };
}

/* ---------------- Từ → Nghĩa trắc nghiệm ---------------- */

/** Số phương án của thẻ Từ → Nghĩa và số nghĩa gần nghĩa (soạn sẵn ở data/m2w-hard.json) tối đa. */
export const W2M_OPTIONS = 6;
export const W2M_NEAR_MAX = 3;

/**
 * Phương án cho thẻ Từ → Nghĩa: mỗi phương án là nghĩa của một từ khác.
 *  - tối đa 3 từ gần nghĩa soạn sẵn (cùng hướng, khác sắc thái hoặc mức độ; có lý do loại);
 *  - phần còn lại lấy từ pickDistractors (confusables, cùng nhóm khác mức, cùng hướng nghĩa).
 * Loại phương án có nghĩa hiển thị trùng nhau hoặc quá gần nghĩa đáp án (tooClose) để chỉ có một đáp án đúng,
 * và không để hai phương án sai chung một cụm nghĩa (loại được cả hai cùng lúc, thành gợi ý đáp án).
 * Trả về {options (chưa xáo), near: [id]}.
 */
export function pickMeaningOptions(word, idx, hard, rng = Math.random) {
  const e = hardEntry(word, idx, hard);
  const out = [word.id], near = [];
  const seen = new Set([normMeaning(word.meaning)]);
  const add = (id, isNear) => {
    const w = idx.byId[id];
    if (!w || out.length >= W2M_OPTIONS || out.includes(id)) return;
    const m = normMeaning(w.meaning);
    if (!m || seen.has(m)) return;
    // hai phương án sai chung một cụm nghĩa (vd "hiếu chiến" / "hiếu chiến, hung hăng") thì loại được cả hai một lúc: chỉ giữ một
    const bg = bigrams(w.meaning);
    if (out.slice(1).some((o) => { for (const x of bigrams(idx.byId[o].meaning)) if (bg.has(x)) return true; return false; })) return;
    seen.add(m); out.push(id); if (isNear) near.push(id);
  };
  if (e) shuffle(e.near.map((x) => x.id), rng).forEach((id) => { if (near.length < W2M_NEAR_MAX) add(id, true); });
  pickDistractors(word, idx, W2M_OPTIONS + 4, rng).forEach((id) => add(id, false));
  return { options: out, near };
}
