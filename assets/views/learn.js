// Tab kiến thức Reading (#rclearn) và Quant (#qlearn): định dạng, cách làm, các dạng câu và bài mẫu có lời giải.
// Chỉ đọc và xem mẫu; luyện tập nằm ở tab Luyện tập (#reading, #quant). Nội dung tóm tắt từ The Official Guide qua NotebookLM.
import { App, esc, views, actions, heldIds, syncHash } from '../state.js';
import { LS } from '../api.js';
import { tocLayout, bindToc, callout, calloutList } from './ui.js';
import { LENGTHS, taskOf } from '../rcpractice.js';
import { RC_GROUPS, RC_LESSONS, RC_CHEAT, RC_SIGNALS, WRONG, lessonById } from '../rclessons.js';
import { rcAnswers } from '../reading.js';
import { TEMPLATE_IDS, templateMeta, makeItem, TRAPS, TOPICS, QC_CHOICES, FMT_LABEL, answerText } from '../quant.js';

const LETTERS = 'ABCDE';
const sentHtml = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b class="rc-bold">$1</b>');
const sentPlain = (s) => String(s || '').replace(/\*\*/g, '');

/* ================= Reading ================= */
// Bài giảng từng trang: #rclearn là lộ trình 13 dạng, #rclearn/<id> là một bài (lý thuyết, mẹo, bẫy, 3 bước, câu làm thử).
const FLAWS = [
  ['Nhân quả vội', 'Xảy ra trước hoặc đi cùng không có nghĩa là gây ra. Tìm yếu tố thứ ba hoặc chiều nhân quả ngược.'],
  ['Giải thích khác', 'Cùng một dữ kiện có thể do nguyên nhân khác. Phương án đưa ra nguyên nhân khác thường làm yếu lập luận.'],
  ['Giả định ngầm', 'Kết luận cần một tiền đề không nói ra. Phá tiền đề đó là làm yếu; xác nhận nó là củng cố.'],
  ['Mẫu khảo sát', 'Mẫu nhỏ, không đại diện, câu hỏi dẫn dắt, người trả lời tự chọn tham gia.'],
  ['Số lượng và tỷ lệ', 'Số tuyệt đối tăng không có nghĩa tỷ lệ tăng. Số khiếu nại tăng có thể do khiếu nại dễ hơn.'],
  ['Khái quát quá mức', 'Kết quả hẹp bị mở rộng thành kết luận chung; phương án nói quá ý tác giả.']
];

/** Câu mẫu cho một dạng: lấy từ đoạn không bị giữ cho đề thi thử, ưu tiên đoạn đã làm (đỡ lộ đoạn chưa làm). */
function rcSample(task) {
  if (!App.reading || !App.user) return null;
  const held = heldIds();
  const done = new Set((LS.get('gre.rcHist.' + App.user.userId, []) || []).map((a) => a.pid));
  const ps = App.reading.passages.filter((p) => !p.questionIds.some((id) => held.has(id)))
    .sort((a, b) => (done.has(b.id) ? 1 : 0) - (done.has(a.id) ? 1 : 0));
  for (const p of ps) {
    const id = p.questionIds.find((qid) => taskOf(App.reading.byId[qid]) === task);
    if (id) return { p, q: App.reading.byId[id], seen: done.has(p.id) };
  }
  return null;
}
function rcSampleHtml(task) {
  const s = rcSample(task);
  if (!s) return '<p class="muted small">Chưa có câu mẫu dùng được cho dạng này (các câu đang được giữ cho đề thi thử).</p>';
  const { p, q } = s;
  const ans = rcAnswers(q);
  let k = 0;
  const passage = p.paragraphs.map((para) => '<p>' + para.map((x) => { const i = k++; return '<span class="rc-sent' + (q.kind === 'sentence' ? ' smp-' + i : '') + '" data-i="' + i + '">' + sentHtml(x) + '</span>'; }).join(' ') + '</p>').join('');
  let h = '<div class="sample"><div class="sample-head">📝 Câu mẫu' + (s.seen ? '' : ' <span class="muted small">(đoạn bạn chưa làm ở Luyện tập)</span>') + '</div>' +
    '<details class="sample-passage"' + (p.length === 'argument' ? ' open' : '') + '><summary>Đoạn văn: ' + esc(p.title) + ' · ' + esc(LENGTHS[p.length] || '') + '</summary><div class="rc-text">' + passage + '</div></details>' +
    '<p class="rc-stem">' + esc(q.stem) + '</p>';
  if (q.kind !== 'sentence') h += '<ol class="sample-opts" type="' + (q.kind === 'mc' ? 'A' : '1') + '">' + q.options.map((o) => '<li>' + esc(o) + '</li>').join('') + '</ol>';
  const shown = q.kind === 'sentence' ? sentPlain(p.sentences[q.answer]) : ans.map((a) => (q.kind === 'mc' ? LETTERS[q.options.indexOf(a)] : q.options.indexOf(a) + 1) + '. ' + a).join('; ');
  return h + '<details class="sample-ans"><summary>Xem đáp án và giải thích</summary><div class="small"><b>Đáp án:</b> ' + esc(shown) + '</div><div class="explain small">' + esc(q.explanation || '') + '</div></details></div>';
}

/* ---- Bài giảng ---- */
const RL = { page: null };
/** Markdown tối giản cho nội dung bài: **đậm**, *tiếng Anh nghiêng*. */
const mdl = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i lang="en">$1</i>');
const isDang = (l) => /^\d+$/.test(l.n);
const lessonName = (l) => (isDang(l) ? 'Dạng ' + l.n + ' · ' : '') + l.title;
const rlHref = (l) => '#rclearn/' + encodeURIComponent(l.id);
const rlList = (kind, title, items, ordered) =>
  callout(kind, title, '<' + (ordered ? 'ol' : 'ul') + ' class="tips-list">' + items.map((x) => '<li>' + mdl(x) + '</li>').join('') + '</' + (ordered ? 'ol' : 'ul') + '>');
function rlTable(t) {
  return (t.title ? '<h3 class="rl-h3">' + esc(t.title) + '</h3>' : '') + '<div class="table-wrap"><table class="mock-table rl-table"><thead><tr>' +
    t.cols.map((c) => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    t.rows.map((r) => '<tr>' + r.map((c) => '<td>' + mdl(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}

/** Mục lục bên trái: 4 nhóm, mỗi bài một dòng có số. */
function rlNav(cur) {
  return '<details class="rl-nav" data-rlnav><summary>Mục lục Reading</summary><a class="rl-nav-home' + (cur ? '' : ' on') + '" href="#rclearn">Lộ trình</a>' +
    RC_GROUPS.map((g) => '<div class="rl-nav-g"><div class="rl-nav-t">' + esc(g.title) + '</div><ol>' +
      RC_LESSONS.filter((l) => l.group === g.id).map((l) => '<li><a href="' + rlHref(l) + '"' + (cur === l.id ? ' class="on" aria-current="page"' : '') + '><span class="rl-n">' + esc(l.n) + '</span><span>' + esc(l.title) + '</span></a></li>').join('') +
      '</ol></div>').join('') + '</details>';
}

function rlHome() {
  let h = '<div class="page-head"><h1>Reading</h1><p>13 dạng câu, mỗi dạng một bài: dạng này kiểm tra gì, mẹo, bẫy, quy trình 3 bước, rồi một câu làm thử có giải thích từng phương án. Luyện đề thật ở <a href="#reading" data-nav="reading">Luyện tập › Reading</a>.</p></div>' +
    '<ol class="rl-chain"><li><b>Nền tảng</b><span>4 kiểu đáp án sai dùng cho mọi dạng</span></li><li><b>Học từng dạng</b><span>Đọc lý thuyết, làm thử ngay cuối bài</span></li><li><b>Luyện và ôn</b><span>Luyện đúng dạng, liếc trang Ôn nhanh trước giờ thi</span></li></ol>';
  RC_GROUPS.forEach((g) => {
    h += '<section class="rl-group"><header class="rl-group-head"><span class="rl-group-n">' + esc(g.n) + '</span><div><h2 class="t-h2">' + esc(g.title) + '</h2><p class="muted">' + mdl(g.intro) + '</p></div></header><ol class="rl-list">' +
      RC_LESSONS.filter((l) => l.group === g.id).map((l) => '<li><a class="rl-item" href="' + rlHref(l) + '"><span class="rl-n">' + esc(l.n) + '</span><span class="rl-item-b"><span class="rl-item-t">' +
        esc(lessonName(l)) + '</span><span class="rl-item-s">' + mdl(l.summary) + '</span></span></a></li>').join('') + '</ol></section>';
  });
  return '<div class="rl-home">' + h + '</div>';
}

/** Câu làm thử: bấm một phương án (hoặc một câu trong đoạn) để chấm và mở giải thích. */
function rlExample(ex) {
  const sent = ex.kind === 'sentence';
  let k = 0;
  const passage = ex.passage.map((para) => '<p>' + para.map((s) => {
    const i = k++;
    const html = mdl(s).replace(/<i lang="en">/g, '<i>');
    return sent ? '<span class="rl-sent" data-act="rcl-pick" data-i="' + i + '" role="button" tabindex="0"><sup>' + (i + 1) + '</sup> ' + html + '</span>' : html;
  }).join(' ') + '</p>').join('');
  const opts = sent ? '' : '<div class="rl-opts">' + ex.options.map((o, i) => '<button class="rl-opt" data-act="rcl-pick" data-i="' + i + '"><b>' + LETTERS[i] + '</b><span>' + esc(o) + '</span></button>').join('') + '</div>';
  const why = '<ol class="rl-why-list" type="' + (sent ? '1' : 'A') + '">' + ex.why.map(([w, t], i) => '<li' + (i === ex.answer ? ' class="ans"' : '') + '><span class="rl-tag ' + (w === 'ok' ? 'good' : 'bad') + '">' + esc(WRONG[w] || w) + '</span> ' + mdl(t) + '</li>').join('') + '</ol>';
  return '<section class="card rl-ex" data-ans="' + ex.answer + '" data-sent="' + (sent ? 1 : 0) + '"><div class="rl-ex-head">✍️ Làm thử</div>' +
    '<div class="rc-text">' + passage + '</div><p class="rc-stem">' + esc(ex.stem) + '</p>' + opts +
    '<div class="rl-ex-tools"><button class="btn quiet" data-act="rcl-pick" data-i="-1">Xem đáp án</button><button class="btn quiet" data-act="rcl-reset" hidden>Làm lại</button></div>' +
    '<div class="rl-verdict" hidden></div><div class="rl-why" hidden><div class="rl-why-t">Giải thích từng ' + (sent ? 'câu' : 'phương án') + '</div>' + why +
    (ex.note ? callout('note', '', '<div class="small">' + mdl(ex.note) + '</div>') : '') + '</div></section>';
}

function rlCheat() {
  return '<div class="table-wrap"><table class="mock-table rl-table"><thead><tr><th>#</th><th>Dạng</th><th>Cách làm</th><th>Bẫy</th></tr></thead><tbody>' +
    RC_CHEAT.map((r) => '<tr><td class="num">' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td><td>' + mdl(r[2]) + '</td><td>' + mdl(r[3]) + '</td></tr>').join('') + '</tbody></table></div>' +
    rlList('note', '4 kiểu đáp án sai (mọi dạng)', ['**Quá hẹp · Quá mạnh · Sai quan hệ · Ngoài bài.** Thấy *always, all, any, prove* thì nghi ngờ ngay.']) +
    rlList('tip', 'Trước khi bấm', ['Trỏ được câu căn cứ; đừng chọn theo cảm giác *nhạt, vừa phải*.', 'Nghĩa từ: che từ đi và tự điền trước.', 'Thái độ: thái độ **với ai**?', 'Lập luận: đọc câu hỏi trước, gọi tên khoảng hở trước khi đọc phương án.']) +
    rlList('tip', 'Nhịp làm bài', ['Khoảng 1 phút 30 giây mỗi câu. Đoạn khó: đánh dấu, quay lại sau.', 'Câu ô vuông: xét từng phương án độc lập. Không bỏ trống câu nào.']);
}

function rlLesson(l) {
  const i = RC_LESSONS.indexOf(l), prev = RC_LESSONS[i - 1], next = RC_LESSONS[i + 1];
  const g = RC_GROUPS.find((x) => x.id === l.group);
  let h = '<nav class="rl-crumbs"><a href="#rclearn">Reading</a> › ' + esc(g.title) + '</nav><h1 class="rl-title"><span class="rl-n big">' + esc(l.n) + '</span>' + esc(lessonName(l)) + '</h1>' +
    '<p class="rl-sum">' + mdl(l.summary) + '</p>';
  if (l.cheat) h += rlCheat();
  else {
    if (l.stems) h += '<div class="rl-stems"><div class="rl-label">Đề thường hỏi</div><ul>' + l.stems.map((s) => '<li>' + mdl(s) + '</li>').join('') + '</ul></div>';
    h += '<h2 class="rl-h2">Dạng này kiểm tra gì</h2>' + l.idea.map((p) => '<p class="rl-p">' + mdl(p) + '</p>').join('');
    if (l.tips || l.tipsMore || l.signals || l.flaws) {
      h += '<h2 class="rl-h2">Mẹo</h2>';
      if (l.tips) h += rlTable(l.tips);
      if (l.signals) h += rlTable({ title: 'Từ tín hiệu: bản đồ của bài', cols: ['Tín hiệu', 'Cho biết'], rows: RC_SIGNALS.map(([a, b]) => ['*' + a + '*', b]) });
      if (l.flaws) h += '<h3 class="rl-h3">Lỗi lập luận hay gặp</h3><dl class="tips-dl">' + FLAWS.map(([a, b]) => '<dt>' + esc(a) + '</dt><dd>' + esc(b) + '</dd>').join('') + '</dl>';
      if (l.tipsMore) h += rlList('tip', 'Mẹo nhanh', l.tipsMore);
    }
    h += rlList('trap', 'Bẫy hay gặp', l.traps) + rlList('note', l.stepsTitle || 'Quy trình 3 bước', l.steps, true);
    if (l.ex) h += rlExample(l.ex);
    if (l.task) {
      h += '<details class="rl-real"><summary>Thêm một câu thật từ ngân hàng đề</summary>' + rcSampleHtml(l.task) + '</details>' +
        '<div class="learn-actions"><button class="btn primary" data-act="rcp-drill-go" data-id="' + l.task + '">Luyện dạng này ›</button></div>';
    }
  }
  h += '<nav class="rl-pager">' + (prev ? '<a class="rl-prev" href="' + rlHref(prev) + '"><small>← Bài trước</small><span>' + esc(lessonName(prev)) + '</span></a>' : '<span></span>') +
    (next ? '<a class="rl-next" href="' + rlHref(next) + '"><small>Bài sau →</small><span>' + esc(lessonName(next)) + '</span></a>' : '<span></span>') + '</nav>';
  return '<article class="rl-page">' + h + '</article>';
}

function rlReveal(box, i) {
  if (box.classList.contains('done')) return;
  const a = +box.dataset.ans, sent = box.dataset.sent === '1';
  box.classList.add('done');
  box.querySelectorAll('[data-act="rcl-pick"][data-i]').forEach((el) => {
    const k = +el.dataset.i;
    if (k < 0) { el.hidden = true; return; }
    el.classList.toggle('right', k === a);
    el.classList.toggle('wrong', k === i && k !== a);
  });
  const v = box.querySelector('.rl-verdict');
  const ansLabel = sent ? 'câu ' + (a + 1) : LETTERS[a];
  v.className = 'rl-verdict ' + (i < 0 ? '' : i === a ? 'good' : 'bad');
  v.textContent = i < 0 ? 'Đáp án: ' + ansLabel + '.' : i === a ? 'Đúng. Đáp án: ' + ansLabel + '.' : 'Chưa đúng. Đáp án: ' + ansLabel + '. Đọc lý do loại từng phương án bên dưới.';
  v.hidden = false;
  box.querySelector('.rl-why').hidden = false;
  box.querySelector('[data-act="rcl-reset"]').hidden = false;
}
actions['rcl-pick'] = (t) => { const box = t.closest('.rl-ex'); if (box) rlReveal(box, +t.dataset.i); };
actions['rcl-reset'] = (t) => {
  const box = t.closest('.rl-ex');
  if (!box) return;
  box.classList.remove('done');
  box.querySelectorAll('[data-act="rcl-pick"]').forEach((el) => { el.classList.remove('right', 'wrong'); el.hidden = false; });
  box.querySelector('.rl-verdict').hidden = true;
  box.querySelector('.rl-why').hidden = true;
  t.hidden = true;
};

views.rclearn = {
  title: 'Reading',
  wide: () => true,
  enter(sub) {
    RL.page = sub && sub[0] && lessonById(sub[0]) ? sub[0] : null;
    if (sub && sub[0] && !RL.page && App.view === 'rclearn') syncHash(true); // id lạ: về lộ trình, sửa luôn thanh địa chỉ
  },
  path() { return RL.page ? [RL.page] : []; },
  render() {
    const l = RL.page && lessonById(RL.page);
    return '<div class="rl-layout">' + rlNav(l ? l.id : null) + '<div class="rl-main">' + (l ? rlLesson(l) : rlHome()) + '</div></div>';
  },
  after() {
    const nav = document.querySelector('[data-rlnav]');
    if (nav && window.matchMedia('(min-width: 900px)').matches) nav.open = true;
    // Câu chọn trong đoạn: Enter hoặc Space trên một câu cũng chấm như bấm chuột
    document.querySelectorAll('.rl-sent').forEach((el) => el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); actions['rcl-pick'](el); }
    }));
  }
};

/* ================= Quant ================= */
function quantSampleHtml(it) {
  let h = '<div class="sample"><div class="sample-head">📝 Bài mẫu · ' + esc(FMT_LABEL[it.fmt]) + '</div>';
  if (it.fmt === 'qc') {
    h += '<div class="qz-given">' + esc(it.stem) + '</div><div class="qz-qty"><div><span class="muted small">Quantity A</span><b>' + esc(it.qa) + '</b></div><div><span class="muted small">Quantity B</span><b>' + esc(it.qb) + '</b></div></div>' +
      '<ol class="sample-opts" type="A">' + ['A', 'B', 'C', 'D'].map((o) => '<li>' + esc(QC_CHOICES[o]) + '</li>').join('') + '</ol>';
  } else {
    h += '<p class="rc-stem">' + esc(it.stem) + '</p>';
    if (it.options && it.fmt !== 'num') h += '<ol class="sample-opts" type="' + (it.fmt === 'mc' ? 'A' : '1') + '">' + it.options.map((o) => '<li>' + esc(o) + '</li>').join('') + '</ol>';
  }
  return h + '<details class="sample-ans"><summary>Xem lời giải</summary><div class="small"><b>Đáp án:</b> ' + esc(answerText(it)) + '</div><div class="explain small">' + esc(it.explain) + '</div></details></div>';
}

views.qlearn = {
  title: 'Quant',
  wide: () => true,
  render() {
    const meta = templateMeta();
    let m = '<section class="card tips-card toc-sec" id="q-format"><h2 class="section">Định dạng Quantitative Reasoning</h2>' +
      '<div class="table-wrap"><table class="mock-table"><thead><tr><th>Section</th><th>Số câu</th><th>Thời gian</th></tr></thead><tbody>' +
      '<tr><td>Section 1</td><td>12</td><td>21 phút</td></tr><tr><td>Section 2</td><td>15</td><td>26 phút</td></tr></tbody></table></div>' +
      '<ul class="tips-list">' + ['Section 2 dễ hay khó tùy kết quả Section 1 (thích ứng theo section).',
        'Quantitative Comparison: so sánh Quantity A và Quantity B với 4 phương án cố định.',
        'Chọn 1 đáp án trong 5; chọn mọi đáp án đúng (ô vuông, không điểm từng phần).',
        'Điền số: một ô cho số nguyên hoặc thập phân, hai ô cho phân số. Phân số không cần rút gọn; chỉ làm tròn khi đề yêu cầu, ở bước cuối.',
        'Có máy tính trên màn hình: dùng cho phép tính dài hoặc căn; tính nhẩm và phân số chính xác thì không cần.'].map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></section>';
    m += '<section class="card tips-card toc-sec" id="q-qc"><h2 class="section">Quantitative Comparison</h2>' +
      '<ol class="sample-opts" type="A">' + ['A', 'B', 'C', 'D'].map((o) => '<li>' + esc(QC_CHOICES[o]) + '</li>').join('') + '</ol>' +
      calloutList('tip', 'Chiến lược', ['Thử nhiều loại số: số âm, 0, phân số giữa 0 và 1, số rất lớn, hai biến bằng nhau. Hai lần thử cho hai kết quả khác nhau thì chọn D.',
        'Rút gọn hai vế bằng phép biến đổi giữ chiều: cộng trừ cùng một lượng, nhân chia cùng một số dương.',
        'Không chọn D nếu cả hai đại lượng tính ra được con số cụ thể.', 'Hình vẽ không theo tỉ lệ: không suy độ dài hay góc từ hình.']) +
      callout('trap', 'Bẫy kinh điển', '<div class="small">Chỉ thử một số dễ (như x = 2) rồi kết luận. Với miền như 0 &lt; x &lt; 1 hay x ≠ 0, thử cả hai cận và số âm nếu được phép.</div>') + '</section>';
    Object.keys(TOPICS).forEach((tp) => {
      const tpls = TEMPLATE_IDS.filter((id) => meta.topic[id] === tp);
      const seenTrap = new Set();
      let cards = '';
      tpls.forEach((id) => {
        const trap = meta.trap[id];
        if (seenTrap.has(trap)) return;
        seenTrap.add(trap);
        const it = makeItem(id, 424242 + id.length * 97);
        cards += '<article class="card learn-card"><h3 class="learn-h">⚠️ ' + esc(TRAPS[trap].label) + '</h3>' + callout('tip', 'Cách tránh', '<div class="small">' + esc(TRAPS[trap].tip) + '</div>') + quantSampleHtml(it) + '</article>';
      });
      if (cards) m += '<section class="toc-sec" id="q-' + tp + '"><h2 class="t-h2">' + esc(TOPICS[tp]) + '</h2>' + cards + '</section>';
    });
    m += '<section class="card tips-card toc-sec" id="q-read"><h2 class="section">Đọc đề, đơn vị, ước lượng</h2>' +
      calloutList('tip', 'Nguyên tắc', ['Trả lời đúng điều được hỏi: số lượng hay giá trị, tổng hay đơn giá, phần trăm hay điểm phần trăm.',
        'Kiểm tra đơn vị và bậc độ lớn (nghìn, triệu; phút, giây). Đổi đơn vị để tính thì đổi ngược ở bước cuối.',
        'Ô có dấu % thì nhập 33 cho 33%, không nhập 0.33.', 'Phương án cách xa nhau thì ước lượng; xem phương án trước để biết cần chính xác tới đâu.',
        'Không thêm giả định ngoài đề (thuế, múi giờ…).']) + '</section>';
    const toc = [['q-format', 'Định dạng'], ['q-qc', 'So sánh (QC)']].concat(Object.keys(TOPICS).filter((tp) => TEMPLATE_IDS.some((id) => meta.topic[id] === tp)).map((tp) => ['q-' + tp, TOPICS[tp]])).concat([['q-read', 'Đọc đề và đơn vị']]);
    return '<div class="page-head"><h1>Quant</h1><p>Định dạng, chiến lược và các kiểu bẫy, mỗi kiểu một bài mẫu có lời giải. Luyện tập ở <a href="#quant" data-nav="quant">Luyện tập › Quant</a>.</p></div>' + tocLayout(toc, m, 'Quant');
  },
  after() { bindToc(); }
};

