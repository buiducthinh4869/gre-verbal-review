// Thành phần hiển thị dùng chung giữa các trang.
import { App, esc, word, stateOf, fmtDate, fmtIsoDate } from '../state.js';
import { renderMarkup } from '../render.js';
import { contentBar, editableRows, wordExercises } from './content.js';
import { isAdmin } from '../state.js';
import { pickHardOptions, hardEntry } from '../distractors.js';

/** Chi tiết một từ: sắc thái, mức, ví dụ, collocation, gốc từ, từ dễ nhầm; withStatus: kèm trạng thái của tôi. */
export function wordDetail(w, withStatus) {
  const g = App.idx.groupById[w.group];
  const content = withStatus && !w.custom; // từ trong dữ liệu chung: có đề xuất sửa / chế độ sửa
  const editing = content && App.editMode && isAdmin();
  let h = (content ? contentBar(w) : '') + '<dl class="dl">';
  if (editing) h += editableRows(w);
  else {
  if (w.nuance) h += '<dt>Sắc thái</dt><dd>' + esc(w.nuance) + '</dd>';
  if (g && g.scale && w.level) h += '<dt>Mức</dt><dd>' + w.level + '/4 trên “' + esc(g.title) + '”' + (w.tone ? ' · ' + esc(w.tone) : '') + '</dd>';
  else if (w.degree || w.tone) h += '<dt>Mức</dt><dd>' + (w.degree ? w.degree + '/4 so với nhóm “' + esc(g ? g.title : '') + '” (tham khảo)' : '') + (w.degree && w.tone ? ' · ' : '') + (w.tone ? esc(w.tone) : '') + '</dd>';
  if (w.example) h += '<dt>Ví dụ</dt><dd class="example">' + renderMarkup(w.example) + '</dd>';
  if (w.collocations && w.collocations.length) h += '<dt>Collocation</dt><dd><ul class="colls">' + w.collocations.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></dd>';
  if (w.root) h += '<dt>Gốc từ</dt><dd>' + esc(w.root) + '</dd>';
  const conf = (w.confusables || []).filter((id) => word(id));
  if (conf.length) {
    h += '<dt>Dễ nhầm với</dt><dd>' + conf.map((id) => (withStatus
      ? '<button class="linkish" data-act="v-jump" data-id="' + id + '">' + esc(word(id).word) + '</button>'
      : '<b>' + esc(word(id).word) + '</b>')).join(', ') + '</dd>';
  }
  }
  if (withStatus) {
    const s = stateOf(w.id);
    h += '<dt>Của tôi</dt><dd>' + (s && s.box
      ? '<div class="mystat"><span>Hộp <b>' + s.box + '</b>/5</span><span>Quên <b>' + s.lapses + '</b> lần</span>' +
        '<span>Ôn gần nhất <b>' + fmtIsoDate(s.lastReviewed) + '</b></span><span>Đến hạn <b>' + fmtDate(s.dueDate) + '</b></span>' +
        (s.confusedWith.length ? '<span>Hay nhầm với <b>' + s.confusedWith.map((id) => esc(word(id) ? word(id).word : id)).join(', ') + '</b></span>' : '') +
        '</div>'
      : '<span class="muted">Chưa học</span>') + '</dd>';
  }
  h += '</dl>';
  if (content) h += wordExercises(w);
  return h;
}

export function resultLine(ok, text) {
  return '<div class="result-line ' + (ok ? 'ok' : 'no') + '" role="status"><span class="ico" aria-hidden="true">' + (ok ? '✓' : '✗') + '</span><span>' + text + '</span></div>';
}

/** Sau câu Nghĩa → Từ: so sánh nghĩa và sắc thái của mọi phương án, đáp án đúng trước, để thấy chỗ khác nhau. */
export function contrastHtml(ids, rightId, pickedId) {
  const order = [rightId].concat(ids.filter((id) => id !== rightId));
  return '<div class="contrast"><div class="contrast-title">Phân biệt các phương án</div><ul>' + order.map((id) => {
    const w = word(id);
    if (!w) return '';
    const cls = id === rightId ? ' right' : id === pickedId ? ' picked' : '';
    return '<li class="' + cls.trim() + '"><b>' + esc(w.word) + '</b>: ' + esc(w.meaning) + (w.nuance ? '<span class="contrast-nu">' + esc(w.nuance) + '</span>' : '') + '</li>';
  }).join('') + '</ul></div>';
}

/* ---------------- Nghĩa → Từ chế độ Khó ---------------- */

const HARD_KEY = 'gre.m2wHard';
/** Lựa chọn Thường / Khó của Nghĩa → Từ, nhớ theo trình duyệt (dùng ở Luyện tập và Câu hỏi nhanh). */
export function m2wHardOn() { try { return localStorage.getItem(HARD_KEY) === '1'; } catch (e) { return false; } }
export function setM2wHard(on) { try { localStorage.setItem(HARD_KEY, on ? '1' : '0'); } catch (e) { /* bộ nhớ trình duyệt bị chặn: chỉ giữ trong phiên */ } }

/**
 * Gán phương án cho thẻ Nghĩa → Từ (một lần). hard = true và từ có dữ liệu Khó: 6 phương án, trong đó 3–4 từ gần nghĩa.
 * Không có dữ liệu Khó (vd từ tự thêm): 4 phương án thường. Ghi c.hard = true khi thẻ thật sự dùng dạng Khó.
 */
export function ensureM2WOptions(c, w, hard, shuffle, pickNormal) {
  if (c.options) return;
  const ho = hard ? pickHardOptions(w, App.idx, App.hard) : null;
  if (ho) { c.hard = true; c.near = ho.near; c.options = shuffle(ho.options); return; }
  c.hard = false;
  c.options = shuffle([w.id].concat(pickNormal()));
}

/** Dòng gợi ý phân biệt của thẻ Khó (luôn hiện: chính nó loại các phương án gần nghĩa). */
export function hardCueHtml(w) {
  const e = hardEntry(w, App.idx, App.hard);
  return e ? '<div class="hard-cue"><span class="hard-cue-label">Cần tìm</span>' + esc(e.cue) + '</div>' : '';
}

/** Lý do loại viết dạng "laud là khen mạnh…": bỏ chữ đầu trùng tên từ (đã in đậm ngay trước) và chữ "là". */
function trimWhy(why, x) {
  const t0 = String(why || '');
  const low = t0.toLowerCase();
  // thử lần lượt: chữ hiển thị đầy đủ ("obscure (v)", "shore up"), id, chữ đầu của chữ hiển thị ("scoff" của "scoff at / mock")
  const heads = [x.word, x.id.replace(/-/g, ' ').replace(/ v$/, ''), x.word.split(/[ /(]/)[0]].map((h) => h.toLowerCase());
  const h = heads.find((k) => k && low.startsWith(k + ' '));
  const t = h ? t0.slice(h.length).replace(/^\s+(là\s+)?/, '') : t0;
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t0;
}

/** Sau thẻ Khó: đáp án, rồi lý do loại từng phương án gần nghĩa, rồi nghĩa các phương án còn lại. */
export function hardContrastHtml(c, w) {
  const e = hardEntry(w, App.idx, App.hard);
  const why = {};
  (e ? e.near : []).forEach((x) => { why[x.id] = x.why; });
  const near = c.options.filter((id) => why[id]);
  const far = c.options.filter((id) => id !== w.id && !why[id]);
  const li = (id, body) => {
    const x = word(id);
    const cls = id === w.id ? 'right' : id === c.picked ? 'picked' : '';
    return '<li' + (cls ? ' class="' + cls + '"' : '') + '><b>' + esc(x.word) + '</b>: ' + body + '</li>';
  };
  let h = '<div class="contrast hard-contrast"><div class="contrast-title">Vì sao chỉ có một đáp án</div><ul>' +
    li(w.id, esc(w.meaning) + (w.nuance ? '<span class="contrast-nu">' + esc(w.nuance) + '</span>' : ''));
  h += near.map((id) => li(id, '<span class="why">' + esc(trimWhy(why[id], word(id))) + '</span>')).join('');
  h += far.map((id) => li(id, esc(word(id).meaning))).join('');
  return h + '</ul></div>';
}

/** Nút chọn Thường / Khó cho Nghĩa → Từ. act: tên action khi bấm. */
export function hardToggleHtml(act, on) {
  return '<div class="seg hard-seg" role="group" aria-label="Độ khó Nghĩa → Từ">' +
    '<button class="chip" data-act="' + act + '" data-id="0" aria-pressed="' + !on + '">Thường · 4 phương án</button>' +
    '<button class="chip" data-act="' + act + '" data-id="1" aria-pressed="' + on + '">Khó · 6 phương án gần nghĩa</button></div>';
}
