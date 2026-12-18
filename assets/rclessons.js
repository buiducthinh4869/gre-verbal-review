/**
 * rclessons.js: nội dung tab kiến thức Reading (#rclearn), dạng bài giảng từng trang.
 * Mỗi bài: lý thuyết ngắn (dạng này kiểm tra gì), mẹo, bẫy, quy trình 3 bước, một câu làm thử có giải thích từng phương án.
 * Đoạn văn ví dụ là bài viết mới, không lấy từ ngân hàng đề. Thuần dữ liệu, test bằng node: tests/rclessons.test.js.
 * Trong đoạn văn, **chữ** là phần in đậm (dùng cho dạng In đậm).
 */

export const RC_GROUPS = [
  { id: 'nen', n: '0', title: 'Nền tảng', intro: 'Đọc trước tiên: đề thi trông thế nào, và 4 kiểu đáp án sai dùng cho mọi dạng câu.' },
  { id: 'doan', n: '1', title: 'Câu hỏi về đoạn văn', intro: 'Dạng 1–7. Hỏi về ý chính, chi tiết, suy luận, vai trò, thái độ, nghĩa từ của một đoạn văn.' },
  { id: 'lapluan', n: '2', title: 'Câu hỏi về lập luận', intro: 'Dạng 8–13. Cả 6 dạng xoay quanh một kỹ năng: tìm khoảng hở giữa bằng chứng và kết luận.' },
  { id: 'on', n: '3', title: 'Ôn nhanh', intro: 'Một trang tóm tắt cả 13 dạng để liếc trước giờ thi.' }
];

/** Nhãn lý do sai, dùng lại trong giải thích từng phương án. */
export const WRONG = {
  narrow: 'Quá hẹp', strong: 'Quá mạnh', relation: 'Sai quan hệ', outside: 'Ngoài bài', contra: 'Trái bài',
  role: 'Tóm nội dung, không nêu vai trò', object: 'Sai đối tượng', direction: 'Sai hướng', common: 'Nghĩa thông dụng', near: 'Gần nghĩa nhưng hỏng logic',
  partial: 'Khớp một phần', strengthen: 'Lại củng cố', weaken: 'Lại làm yếu', scope: 'Ngoài phạm vi', repeat: 'Lặp lại bằng chứng',
  side: 'Bên lề', order: 'Đảo thứ tự', deny: 'Phủ nhận sự kiện', deepen: 'Làm mâu thuẫn sâu thêm', ok: 'Đúng'
};

const STREET = ['After the city installed brighter streetlights on Elm Street, burglaries there fell 30 percent within a year.', 'The council concludes that brighter lighting deters burglary and plans to install it citywide.'];

export const RC_LESSONS = [
  /* ================= 0. Nền tảng ================= */
  {
    id: 'dinh-dang', group: 'nen', n: 'A', title: 'Định dạng và nhịp làm bài',
    summary: 'Reading chiếm khoảng một nửa Verbal. Ba kiểu câu, ba loại đoạn, khoảng 1 phút 30 giây mỗi câu.',
    idea: ['Reading Comprehension có **ba loại đoạn**: đoạn ngắn (100–200 từ), đoạn dài (300–450 từ, chỉ 1–2 đoạn trong cả bài thi) và đoạn lập luận (50–100 từ, một câu hỏi).',
      'Có **ba kiểu câu**: chọn 1 trong 5 (ô tròn); chọn mọi đáp án đúng trong 3 (ô vuông, đúng 1, 2 hoặc cả 3, không có điểm từng phần); chọn một câu trong đoạn văn.'],
    tips: { title: 'Cách đọc theo loại đoạn', cols: ['Loại đoạn', 'Cách đọc lần đầu'], rows: [
      ['Đoạn ngắn', 'Đọc liền một mạch, nắm khung: ai nói gì, tác giả đứng ở đâu.'],
      ['Đoạn dài', 'Ghi nhớ ý chính từng đoạn và chỗ chuyển ý, để biết chi tiết nằm ở đâu.'],
      ['Lập luận', 'Đọc câu hỏi trước. Tìm kết luận, bằng chứng và khoảng hở giữa hai thứ đó.']] },
    signals: true,
    steps: ['Khoảng 1 phút 30 giây mỗi câu; đoạn dài dành thêm khoảng 1 phút để đọc.', 'Đoạn lạ hoặc khó: đánh dấu, làm câu khác trước, quay lại sau.', 'Không bỏ trống: sai không bị trừ điểm.'],
    stepsTitle: 'Nhịp làm bài',
    traps: ['Câu ô vuông: xét từng phương án như một câu đúng/sai riêng, đừng mặc định phải chọn từ 2 trở lên.', 'Dùng kiến thức ngoài, kể cả khi bài nói về lĩnh vực bạn rành.']
  },
  {
    id: 'bon-kieu-sai', group: 'nen', n: 'B', title: '4 kiểu đáp án sai',
    summary: 'Đáp án đúng phải trỏ được vào một câu trong bài. Đáp án sai hầu như luôn thuộc 1 trong 4 kiểu.',
    idea: ['Nguyên tắc vàng: **đáp án đúng phải chỉ ra được bằng một câu cụ thể trong bài**. Không trỏ được câu nào làm căn cứ thì bạn đang suy diễn.',
      'ETS ra đề sao cho đáp án đúng nhiều khi nghe nhạt, còn đáp án sai thì nghe hay nhưng vượt quá những gì bài nói. Học kỹ 4 kiểu sai dưới đây thì phần lớn bẫy của 13 dạng là chúng lặp lại.'],
    tips: { title: '4 kiểu sai', cols: ['Kiểu sai', 'Nghĩa là'], rows: [
      ['Quá hẹp', 'Đúng, nhưng chỉ khớp một chi tiết hay một đoạn (bẫy của câu hỏi ý chính).'],
      ['Quá mạnh', 'Bài nói *có thể*, phương án nói *chắc chắn*; bài *dè dặt*, phương án *lên án*.'],
      ['Sai quan hệ', 'Dùng đúng chữ trong bài nhưng đảo nhân quả, đảo so sánh, hoặc gán ý người khác cho tác giả.'],
      ['Ngoài bài', 'Đúng ngoài đời hoặc nghe hợp lý, nhưng bài không nói.']] },
    traps: ['Gắn nhãn *không đề cập* cho mọi phương án sai. Phương án nguy hiểm là phương án **có chữ trong bài nhưng ghép sai**; hãy tách 3 nhãn: ngoài bài, trái bài, sai quan hệ.', 'Thấy phương án đúng là bấm ngay, không xét các phương án còn lại.'],
    stepsTitle: 'Cách xét phương án (2 lượt)',
    steps: ['Lượt 1 (nhanh): loại các phương án sai rõ, thường còn lại 2.', 'Lượt 2 (chậm), với mỗi phương án còn lại: chữ nào trong phương án này làm nó sai? Chỉ ra được thì loại.', 'Với phương án định chọn: mỗi phần của nó có căn cứ ở câu nào? Phương án hai vế thì cả hai vế đều cần căn cứ.'],
    ex: {
      passage: [['For decades, historians attributed the decline of a northern trading league to competition from foreign shipping.', 'Recent scholarship, however, locates the cause earlier: disputes among member cities over tariffs weakened the league before foreign competition intensified.', 'This revision is persuasive, though it may overstate how unified the league was at its peak.', 'The tariff records it relies on are, admittedly, fragmentary.']],
      stem: 'Which of the following is supported by the passage?',
      options: ['The tariff records used by recent scholars are complete.', 'Foreign competition caused the disputes among member cities.', 'Recent scholarship has disproved the traditional view of the league\'s decline.',
        'According to recent scholarship, tariff disputes weakened the league before foreign competition intensified.', 'Foreign shipping companies were often owned by former league merchants.'],
      answer: 3,
      why: [['contra', 'Câu cuối nói hồ sơ thuế *fragmentary*, tức là không đầy đủ.'], ['relation', 'Bài có cả hai chữ nhưng không nói chúng có quan hệ nhân quả.'], ['strong', 'Tác giả chỉ thấy cách giải thích mới *persuasive*, không nói nó *disproved* quan điểm cũ.'],
        ['ok', 'Diễn đạt lại câu 2.'], ['outside', 'Bài không nói gì về chủ sở hữu các hãng tàu.']]
    }
  },

  /* ================= 1. Câu hỏi về đoạn văn ================= */
  {
    id: 'purpose', task: 'purpose', group: 'doan', n: '1', title: 'Ý chính / mục đích',
    summary: 'Tác giả viết đoạn này để làm gì? Kiểm tra động từ và phạm vi của từng phương án.',
    stems: ['The primary purpose of the passage is to…', 'Which of the following best describes the organization of the passage?', 'Which of the following best states the main idea?'],
    idea: ['Đề kiểm tra bạn có nắm được **khung của cả bài** không, không cần nhớ chi tiết. Đây là dạng nên trả lời được ngay sau lần đọc đầu.',
      'Phương án đúng gần như luôn có dạng **động từ + đối tượng**: *to challenge a traditional explanation…*, *to describe a study…*. Vì vậy mỗi phương án được kiểm tra bằng 2 phép thử.'],
    tips: { title: '2 phép thử', cols: ['Phép thử', 'Câu hỏi đặt ra'], rows: [
      ['Động từ có đúng mức?', '*describe, present* → *question, complicate* → *argue, challenge* → *refute, prove*. Tác giả chỉ đặt nghi vấn mà phương án nói *refute* là quá mạnh.'],
      ['Phạm vi có phủ cả bài?', 'Phương án chỉ ứng với 1–2 câu là quá hẹp, dù nội dung đúng.']] },
    tipsMore: ['Câu 2 hoặc 3 có *however, yet, but* thì bài gần như chắc theo khung **quan điểm cũ → quan điểm mới**; động từ đúng thường là *challenge, complicate, revise*.', 'Câu cuối thường cho biết tác giả đứng ở đâu và bài dẫn tới đâu.'],
    traps: ['Quá hẹp: chỉ khớp một đoạn hay một chi tiết. Đây là bẫy phổ biến nhất của dạng này.', 'Quá mạnh: cho rằng tác giả chứng minh hay giải quyết xong khi tác giả chỉ bàn.'],
    steps: ['Đọc xong bài, tự tóm 1 câu: *Tác giả [động từ] [cái gì], rồi [động từ] [cái gì].*', 'Loại phương án sai động từ (quá mạnh, sai hướng).', 'Loại phương án sai phạm vi (quá hẹp, hoặc nói thứ bài không có).'],
    ex: {
      passage: [['Ecologists have long assumed that urban birds sing at night because artificial lighting disrupts their sense of time.', 'A recent field study complicates this view.', 'Researchers found that robins in brightly lit but quiet parks rarely sang at night, whereas robins in dim but noisy areas often did.', 'The study\'s authors propose that daytime noise, not light, drives nocturnal singing: birds shift their songs to hours when they can be heard.', 'The finding does not rule out a role for light, since the study covered only one city, but it suggests that efforts to reduce light pollution alone may not restore normal singing patterns.']],
      stem: 'The primary purpose of the passage is to',
      options: ['describe the methods researchers used to observe robins in urban parks', 'argue that artificial lighting has no effect on the behavior of urban birds', 'compare the singing habits of robins in several different cities',
        'present evidence that complicates a common explanation and note a consequence of that evidence', 'demonstrate conclusively that daytime noise causes birds to sing at night'],
      answer: 3,
      why: [['narrow', 'Chỉ ứng với câu 3; bài cũng không mô tả phương pháp, chỉ nêu kết quả.'], ['strong', 'Bài nói rõ *does not rule out a role for light*.'], ['contra', 'Nghiên cứu chỉ làm ở *one city*.'],
        ['ok', 'Nửa đầu khớp câu 2 (*complicates this view*), nửa sau khớp câu cuối (*efforts to reduce light pollution alone may not…*). Cả hai vế đều có căn cứ.'], ['strong', 'Tác giả nghiên cứu chỉ *propose*, không *demonstrate conclusively*.']]
    }
  },
  {
    id: 'detail', task: 'detail', group: 'doan', n: '2', title: 'Chi tiết',
    summary: 'Bài nói thẳng, đáp án chỉ là paraphrase. Bẫy chính: đúng chữ nhưng ghép sai quan hệ.',
    stems: ['According to the passage, which of the following is true of X?', 'The passage states that…', '…all of the following EXCEPT (tìm phương án bài không nói)'],
    idea: ['Đề kiểm tra 2 kỹ năng: **tìm đúng chỗ** trong bài, và **nhận ra cùng một ý viết bằng chữ khác**. Đáp án đúng hầu như không chép nguyên văn bài.',
      'Nghịch lý của dạng này: **phương án lặp lại nhiều chữ của bài thường là bẫy**, phương án dùng chữ khác mà giữ đúng ý mới là đáp án.'],
    tips: { title: '3 kiểu sai quan hệ', cols: ['Kiểu', 'Ví dụ'], rows: [
      ['Sai chủ thể', 'Bài nói A làm X, phương án nói B làm X.'],
      ['Sai nhân quả', 'Bài nói A và B cùng xảy ra, phương án nói A gây ra B.'],
      ['Lấy quan điểm bị bác bỏ làm sự thật', 'Bài viết *Historians once believed X, but…*, phương án lại khẳng định X.']] },
    traps: ['Dùng đúng chữ trong bài nhưng sai quan hệ giữa các ý.', 'Kiến thức ngoài: đúng ngoài đời nhưng bài không nói.'],
    steps: ['Lấy từ khóa trong câu hỏi, quay lại đúng chỗ đó trong bài.', 'Đọc cả câu trước và câu sau; quan hệ giữa các ý thường nằm ở câu kế bên.', 'Với mỗi phương án: câu nào trong bài nói điều này, có đúng chủ thể, đúng quan hệ không?'],
    ex: {
      passage: [['In the early nineteenth century, textile mills in New England recruited young women from rural farms, offering cash wages that farm work rarely provided.', 'Mill owners promoted the arrangement as temporary: most workers stayed only a few years before marrying or returning home.', 'Historians once read this turnover as evidence that the women found mill work intolerable.', 'Payroll records suggest a different picture.', 'Many workers left and later returned to the same mill, and a sizable share sent part of their wages to family members, often to fund a brother\'s education.', 'For these women, one historian argues, mill work was less an escape from the farm than a strategy for supporting it.']],
      stem: 'According to the passage, which of the following is true of the women who worked in the mills?',
      options: ['They left the mills because they found the work intolerable.', 'They earned higher wages than men who worked in the same mills.', 'Some of them used their earnings to help pay for a relative\'s schooling.',
        'Mill owners required them to send part of their wages to their families.', 'Most of them remained at the mills for the rest of their working lives.'],
      answer: 2,
      why: [['relation', 'Đây là quan điểm cũ (*Historians once read…*) mà bài đã bác bỏ.'], ['outside', 'Bài có chữ *wages* nhưng chỉ so với việc đồng áng, không so với nam giới.'], ['ok', 'Paraphrase của *sent part of their wages… to fund a brother\'s education*.'],
        ['relation', 'Bài **có** nói chuyện gửi tiền về nhà, nhưng là phụ nữ tự gửi; bài không nói chủ xưởng bắt buộc (sai chủ thể).'], ['contra', 'Bài nói ngược lại: *most workers stayed only a few years*.']]
    }
  },
  {
    id: 'inference', task: 'inference', group: 'doan', n: '3', title: 'Suy luận',
    summary: 'Điều bài không nói thẳng nhưng chắc chắn phải đúng, chỉ cách bài một bước ngắn.',
    stems: ['It can be inferred from the passage that…', 'The passage suggests / implies that…', 'The author would most likely agree with which of the following?'],
    idea: ['Khác dạng Chi tiết: bài **không nói thẳng**, nhưng điều đó **bắt buộc phải đúng** nếu những gì bài nói là đúng.',
      'Chữ *infer* trên GRE hẹp hơn nghĩa thông thường. Nó không có nghĩa là *có thể đoán ra*. Nếu phải tự thêm một giả định để phương án đúng, phương án đó sai.'],
    tips: { title: 'Đáp án đúng thường hình thành từ đâu', cols: ['Nguồn', 'Cách ra đề'], rows: [
      ['Ghép 2–3 câu', 'Câu A nói X, câu B nói Y, nên Z. Không câu nào một mình nói ra Z.'],
      ['Mặt ngược của một câu', '*X đúng nơi có điều kiện P* → ở nơi không có P, X không chắc đúng.'],
      ['Từ tương phản', '*Historians once thought X, but…* → tác giả nghi ngờ X.']] },
    tipsMore: ['Đáp án đúng thường dè dặt: *some, may, less likely*. Thấy *always, all, any, never* thì nghi ngờ trước.', 'Cảm giác *nhạt, vừa phải* chỉ để khoanh vùng. Trước khi bấm, phải chỉ ra được chuỗi câu làm căn cứ.'],
    traps: ['Suy diễn quá xa: hợp lý nhưng bài không đủ căn cứ.', 'Đảo quan hệ: ngược nhân quả hoặc ngược so sánh trong bài.'],
    steps: ['Xác định đối tượng câu hỏi nhắc tới, tìm phần bài liên quan (thường 2–3 câu).', 'Tự hỏi: từ những câu này, điều gì bắt buộc phải đúng?', 'Với mỗi phương án: có cần thêm giả định nào ngoài bài không? Cần thì loại.'],
    ex: {
      passage: [['Economists studying minimum-wage increases in the 1990s expected employers to respond by cutting jobs.', 'In several cases, however, employment in fast-food restaurants held steady after wages rose.', 'One explanation focuses on employer power in local labor markets: where a few large employers dominate hiring, they can pay workers less than the value of what those workers produce.', 'A modest wage floor in such markets raises pay without making workers unprofitable to employ.', 'Critics note that this explanation fits small, isolated towns better than large cities, where workers can choose among many employers.']],
      stem: 'It can be inferred from the passage that the explanation based on employer power would predict which of the following?',
      options: ['Minimum-wage increases will always raise employment in large cities.', 'Any increase in the minimum wage, however large, will leave employment unchanged.', 'Fast-food restaurants pay higher wages than other employers in small towns.',
        'A modest minimum-wage increase is less likely to reduce employment in a town with few employers than in a city with many employers.', 'Economists in the 1990s were mistaken about the effects of minimum wages in all labor markets.'],
      answer: 3,
      why: [['strong', 'Sai 3 chỗ: *always* quá mạnh; *large cities* sai phạm vi; *raise employment* suy quá xa, vì bài chỉ nói việc làm *held steady*.'], ['strong', 'Bài nói *a modest wage floor*, không phải *any increase, however large*.'], ['outside', 'Bài không so lương giữa các chủ; cách giải thích còn nói chủ lớn trả lương thấp.'],
        ['ok', 'Ghép câu 3 (ít chủ thì lương thấp hơn giá trị), câu 4 (ở đó, lương sàn vừa phải không làm mất việc) và câu 5 (thành phố nhiều chủ thì ít phù hợp).'], ['strong', 'Bài chỉ nói *in several cases*, không phải *all labor markets*.']]
    }
  },
  {
    id: 'function', task: 'function', group: 'doan', n: '4', title: 'Chức năng',
    summary: 'Câu hay chi tiết X dùng để làm gì, không phải X nói gì. Phép thử: bỏ X đi thì bài mất gì?',
    stems: ['The author mentions X primarily in order to…', 'The second paragraph serves mainly to…', 'The sentence beginning … functions to…'],
    idea: ['Đề hỏi X **dùng để làm gì** trong bài. Hãy hình dung bài văn là một ngôi nhà: dạng Chi tiết hỏi viên gạch màu gì, dạng Chức năng hỏi viên gạch **đỡ bức tường nào**.',
      'Phép thử: **nếu xóa X khỏi bài, bài mất cái gì?** Mất một ví dụ, một phản biện, hay một sự thừa nhận? Câu trả lời chính là chức năng.'],
    tips: { title: 'Từ tín hiệu và chức năng', cols: ['Tín hiệu', 'Chức năng thường gặp'], rows: [
      ['for instance, for example, consider', '*illustrate*: minh họa nhận định ngay trước'],
      ['however, yet, but', '*contrast, challenge*: đối lập, phản bác'],
      ['admittedly, granted, while it is true', '*concede*: thừa nhận một điểm yếu'],
      ['thus, therefore, seen this way', '*conclude*: rút ra kết luận'],
      ['only, at least, though not', '*qualify*: giới hạn một nhận định']] },
    traps: ['Tóm nội dung thay vì nói vai trò (nói gì thay vì để làm gì).', 'Gán sai quan hệ: chi tiết dùng để đối lập bị coi là ủng hộ, hoặc ủng hộ đúng vai trò nhưng sai quan điểm.'],
    steps: ['Tìm X, đọc câu ngay trước X; chức năng gần như luôn gắn với nhận định đó.', 'Xác định X ủng hộ, phản bác, giới hạn hay minh họa nhận định nào, và đó là nhận định của ai.', 'Chọn phương án có động từ chức năng đúng và đúng đối tượng.'],
    ex: {
      passage: [['Many art historians credit the invention of linear perspective to Renaissance painters in fifteenth-century Florence.', 'This account, while not wrong, can obscure earlier experiments.', 'Fourteenth-century frescoes in Padua, for instance, already show buildings whose lines converge toward a shared point, though not with mathematical precision.', 'What the Florentines added was a geometric method that could be taught and repeated.', 'Seen this way, their achievement lay less in discovering perspective than in turning an intuitive practice into a rule.']],
      stem: 'The author mentions the fourteenth-century frescoes in Padua primarily in order to',
      options: ['describe the techniques fourteenth-century painters used to depict buildings', 'argue that painters in Padua, rather than in Florence, invented linear perspective', 'show that the Florentines\' geometric method was less precise than earlier practice',
        'support the view that Renaissance painters deserve no credit for linear perspective', 'provide an example of earlier work that complicates a common account of the origins of perspective'],
      answer: 4,
      why: [['role', 'Mô tả tranh nói gì, không nói nó dùng để làm gì.'], ['strong', 'Trái với *while not wrong*: tác giả không bác bỏ công của Florence.'], ['relation', 'Đảo chiều: chính tranh Padua mới *not with mathematical precision*.'],
        ['strong', 'Quá mạnh, và trái với *while not wrong*.'], ['ok', 'Hai tín hiệu: *for instance* cho chức năng ví dụ; *while not wrong* cho động từ *complicate* chứ không phải *refute*.']]
    }
  },
  {
    id: 'attitude', task: 'attitude', group: 'doan', n: '5', title: 'Thái độ tác giả',
    summary: 'Hai trục: hướng và mức độ. Luôn hỏi thêm: thái độ với ai?',
    stems: ['The author\'s attitude toward X is best described as…', 'The tone of the passage is…', 'The author regards X with…'],
    idea: ['Đề kiểm tra 2 trục cùng lúc: **hướng** (tích cực, tiêu cực, pha trộn) và **mức độ** (mạnh hay dè dặt). Phần lớn người làm sai ở trục mức độ.',
      'Tác giả GRE viết văn học thuật nên **gần như không cực đoan**. Đáp án đúng thường là thái độ pha trộn, có giới hạn.'],
    tips: { title: 'Cụm từ hay gặp trong phương án', cols: ['Thường đúng', 'Thường sai (quá gắt)'], rows: [
      ['*qualified approval*: tán thành có điều kiện', '*unqualified enthusiasm*'],
      ['*guarded optimism*: lạc quan dè dặt', '*uncritical acceptance*'],
      ['*measured / tempered criticism*', '*outright hostility, contempt*'],
      ['*cautious skepticism*, *ambivalence*', '*dismissive, scornful, indignant*']] },
    tipsMore: ['*neutral, indifferent* chỉ đúng khi tác giả thật sự không đánh giá. Một chữ *persuasive* hay *too often* là đã có thái độ.', 'Một bài có thể có **nhiều đối tượng**: tác giả có thể ủng hộ một chính sách nhưng phê phán người cổ vũ nó. Bằng chứng phải lấy đúng đối tượng đề hỏi.'],
    traps: ['Quá gắt: lên án, phẫn nộ khi tác giả chỉ dè dặt.', 'Lấy quan điểm được thuật lại (*proponents argue…*) làm quan điểm của tác giả, hoặc đúng thái độ nhưng sai đối tượng.'],
    steps: ['Gạch các từ đánh giá của chính tác giả; bỏ qua lời được thuật lại.', 'Xác định hướng và mức độ cho đúng đối tượng đề hỏi.', 'Loại theo thứ tự: sai hướng → sai mức độ → sai đối tượng.'],
    ex: {
      passage: [['Proponents of congestion pricing argue that charging drivers to enter city centers during peak hours will reduce traffic and fund public transit.', 'Their case rests on solid ground: cities that have adopted such charges have generally seen fewer vehicles and faster commutes.', 'Yet proponents too often treat these gains as automatic.', 'The early successes came in cities with dense transit networks that could absorb displaced drivers; in sprawling cities with sparse bus service, a charge may simply shift costs onto commuters who have no alternative.', 'None of this argues against the policy itself, but it suggests that its benefits depend heavily on conditions that advocates seldom examine.']],
      stem: 'The author\'s attitude toward congestion pricing is best described as',
      options: ['enthusiastic endorsement', 'skepticism about whether it has ever reduced traffic', 'approval of the policy coupled with criticism of those who oppose it', 'support tempered by concern about the conditions under which it succeeds', 'outright opposition on the grounds that it harms commuters'],
      answer: 3,
      why: [['strong', 'Sai mức độ: tác giả có lo ngại rõ ràng.'], ['contra', 'Câu 2 nói kết quả giảm xe là có thật (*solid ground*).'], ['object', 'Nửa đầu đúng, nhưng tác giả phê phán **người ủng hộ**; bài không nhắc người phản đối.'],
        ['ok', '*None of this argues against the policy itself* (ủng hộ) + *benefits depend heavily on conditions* (lo ngại).'], ['direction', 'Trái với *None of this argues against the policy itself*.']],
      note: 'Câu hỏi phụ: thái độ với **người ủng hộ** là gì? Căn cứ phải lấy từ *solid ground* (công nhận) và *too often*, *seldom examine* (phê phán), không lấy từ câu nói về chính sách.'
    }
  },
  {
    id: 'vocab', task: 'vocab', group: 'doan', n: '6', title: 'Nghĩa từ trong ngữ cảnh',
    summary: 'GRE hỏi từ quen dùng theo nghĩa phụ. Che từ đi và tự điền trước khi xem phương án.',
    stems: ['In the context in which it appears, X most nearly means…'],
    idea: ['GRE **không** hỏi nghĩa từ khó. Đề chọn **từ quen dùng theo nghĩa phụ**, rồi đưa nghĩa thông dụng vào làm phương án bẫy.',
      'Bước quyết định: **tự điền một từ của mình trước khi xem phương án**. Phương án chỉ để đối chiếu, không phải nguồn nghĩ ra nghĩa.'],
    tips: { title: 'Nghĩa phụ hay ra đề', cols: ['Từ', 'Nghĩa quen (bẫy)', 'Nghĩa phụ'], rows: [
      ['qualified', 'đủ tiêu chuẩn', 'có giới hạn, dè dặt'], ['discount', 'giảm giá', 'bỏ qua, coi nhẹ'], ['arrest', 'bắt giữ', 'chặn đứng'],
      ['check', 'kiểm tra', 'kìm hãm'], ['realize', 'nhận ra', 'thực hiện được'], ['betray', 'phản bội', 'để lộ ra'],
      ['sanction', 'trừng phạt', 'cho phép, tán thành'], ['temper', 'tính khí', 'làm dịu, giảm bớt'], ['economy', 'nền kinh tế', 'sự tiết kiệm, gọn gàng']] },
    traps: ['Nghĩa thông dụng nhất của từ nhưng không hợp câu.', 'Nghĩa gần chủ đề nhưng làm hỏng logic câu khi thay vào.'],
    steps: ['Che từ đi, đọc cả câu (và câu trước nếu cần).', 'Tự điền một từ giữ được logic câu.', 'Chọn phương án gần từ đó nhất, rồi thay vào câu để kiểm tra lại.'],
    ex: {
      passage: [['The committee\'s report was received with qualified enthusiasm.', 'Members praised its candor but found its recommendations difficult to realize within the existing budget.', 'Several argued that the authors had discounted the cost of retraining staff, a figure that, once included, would arrest any hope of savings in the first decade.']],
      stem: 'In the context in which it appears, arrest most nearly means',
      options: ['detain', 'postpone', 'capture', 'attract', 'halt'],
      answer: 4,
      why: [['common', 'Nghĩa thông dụng: bắt giữ người.'], ['near', 'Chữ *first decade* gợi thời gian nên nghe hợp chủ đề, nhưng *any hope* bị dập tắt chứ không bị hoãn.'], ['common', 'Gần nghĩa bắt giữ, không hợp câu.'], ['common', 'Nghĩa phụ khác (*arrest attention*), không hợp câu.'], ['ok', 'Tự điền *chặn, dập tắt* trước thì ra ngay *halt*.']],
      note: 'Luyện thêm trên cùng đoạn: *qualified* = limited; *realize* = accomplish; *discounted* = disregarded.'
    }
  },
  {
    id: 'select', task: 'select', group: 'doan', n: '7', title: 'Chọn câu trong đoạn',
    summary: 'Dạng Chức năng làm ngược chiều. Tách mô tả thành từng yếu tố, chọn câu khớp đủ tất cả.',
    stems: ['Select the sentence in the passage that presents a finding that challenges an earlier view.', 'Select the sentence that offers an explanation for…'],
    idea: ['Trên máy, bạn **bấm trực tiếp vào câu** trong bài, không có phương án A–E. Đoạn dài thì phạm vi thường giới hạn trong 1–2 đoạn được đánh dấu.',
      'Không có phương án để loại, nên **mọi câu đều là phương án**. Đề sẽ có 2–3 câu khớp một phần mô tả; đáp án là câu khớp **tất cả** yếu tố.'],
    tipsMore: ['Ví dụ tách yếu tố: *offers an explanation* + *for an empirical finding* + *that conflicts with an earlier assumption* = 3 yếu tố cần kiểm tra.', 'Câu nêu hệ quả (*therefore*) hay câu giới hạn (*does not imply… only*) thường nằm ngay cạnh đáp án và có cùng chữ.'],
    traps: ['Khớp một phần mô tả, thiếu một yếu tố bắt buộc (hay gặp: chọn câu nêu phát hiện khi đề hỏi câu giải thích).', 'Câu nằm ngoài đoạn được chỉ định.'],
    steps: ['Tách mô tả thành từng yếu tố.', 'Xét từng câu trong phạm vi, đánh dấu câu đó đáp ứng yếu tố nào.', 'Chọn câu đáp ứng đủ; không dừng ở câu đầu tiên trông có vẻ đúng.'],
    ex: {
      kind: 'sentence',
      passage: [['For much of the twentieth century, economists treated household saving as a response to interest rates: higher returns, they assumed, would induce families to save more.', 'Survey data collected over several decades, however, show only a weak link between the two.', 'One possible reason is that higher rates have two opposing effects: they reward saving, but they also let a household reach a fixed savings goal with smaller deposits.', 'Households saving for a specific target, such as a down payment, may therefore save less when rates rise.', 'This account does not imply that interest rates are irrelevant to saving, only that their effect depends on why households save.', 'Researchers who ignore these motives risk drawing conclusions from averages that conceal opposite responses.']],
      stem: 'Select the sentence that offers an explanation for an empirical finding that conflicts with an earlier assumption. (Bấm vào một câu.)',
      answer: 2,
      why: [['partial', 'Giả định cũ (*they assumed*): là thứ bị mâu thuẫn, không phải lời giải thích.'], ['partial', 'Phát hiện thực nghiệm: nêu phát hiện, không giải thích nó.'], ['ok', '*One possible reason*: giải thích (cơ chế) cho phát hiện ở câu 2, phát hiện này trái với giả định ở câu 1.'],
        ['partial', 'Hệ quả rút ra từ lời giải thích (*therefore*), không giải thích phát hiện.'], ['side', 'Giới hạn lời giải thích (*qualify*), không giải thích phát hiện.'], ['side', 'Hàm ý cho giới nghiên cứu, không giải thích phát hiện.']]
    }
  },

  /* ================= 2. Câu hỏi về lập luận ================= */
  {
    id: 'khoang-ho', group: 'lapluan', n: 'C', title: 'Kỹ năng nền: tìm khoảng hở',
    summary: 'Tách lập luận thành bằng chứng, kết luận, khoảng hở. Tìm khoảng hở trước khi đọc phương án.',
    stems: ['The argument is most vulnerable to criticism on the grounds that it…'],
    idea: ['Một lập luận GRE dài 50–100 từ gồm **bằng chứng** (đề coi là đúng, không phản bác), **kết luận** (tín hiệu: *therefore, thus, concludes, should, plans to*) và **khoảng hở**: bước nhảy từ bằng chứng đến kết luận chưa được chứng minh.',
      'Cả 6 dạng câu lập luận đều là một câu hỏi về khoảng hở: làm yếu là **phá** nó, củng cố là **lấp** nó, giả định là **gọi tên** nó, đánh giá là **đặt câu hỏi** về nó.'],
    tips: { title: '4 loại khoảng hở hay gặp', cols: ['Loại', 'Lập luận nói', 'Khoảng hở'], rows: [
      ['Nhân quả', 'A xảy ra, sau đó B, nên A gây ra B', 'Nguyên nhân khác, hoặc B gây ra A'],
      ['Đại diện', 'Một nhóm mẫu có X, nên tất cả có X', 'Mẫu nhỏ, tự chọn, không đại diện'],
      ['Số lượng và tỷ lệ', 'Số vụ tăng, nên tình hình tệ hơn', 'Quy mô cũng tăng; tỷ lệ mới là thước đo'],
      ['Kế hoạch', 'Làm X sẽ đạt mục tiêu Y', 'X không khả thi hoặc gây tác dụng phụ']] },
    flaws: true,
    traps: ['Phản bác bằng chứng: đề coi bằng chứng là đúng.', 'Đọc phương án trước khi gọi tên khoảng hở, rồi bị phương án dẫn đi.'],
    steps: ['Đọc câu hỏi trước để biết dạng.', 'Gạch kết luận, gạch bằng chứng.', 'Gọi tên khoảng hở bằng một câu, rồi mới đọc phương án.'],
    ex: {
      passage: [STREET],
      stem: 'The argument is most vulnerable to criticism on the grounds that it',
      options: ['fails to consider that some other change on Elm Street might account for the decline in burglaries', 'relies on the opinions of residents rather than on crime data', 'assumes that burglaries will increase on streets without brighter lights',
        'uses a percentage rather than an absolute number to describe the decline', 'proposes a plan without stating how much it will cost'],
      answer: 0,
      why: [['ok', 'Khoảng hở nhân quả: đèn sáng rồi trộm giảm không có nghĩa đèn gây ra việc trộm giảm.'], ['contra', 'Lập luận không dùng ý kiến cư dân.'], ['outside', 'Lập luận không giả định điều này.'], ['side', 'Dùng phần trăm ở đây không phải lỗi.'], ['scope', 'Chi phí không chạm tới kết luận nhân quả.']]
    }
  },
  {
    id: 'weaken', task: 'weaken', group: 'lapluan', n: '8', title: 'Làm yếu',
    summary: 'Phá khoảng hở. Với khoảng hở nhân quả, cách phổ biến nhất là đưa ra nguyên nhân khác.',
    stems: ['Which of the following, if true, most seriously weakens the argument?', '…most seriously undermines the conclusion?'],
    idea: ['Tìm một dữ kiện mới làm kết luận **bớt đáng tin**; không cần bác bỏ hoàn toàn. Cách làm yếu gần như luôn đánh vào khoảng hở.',
      'Chữ *if true*: **chấp nhận phương án là sự thật**, dù nó nghe lạ. Chỉ hỏi: nếu nó đúng, kết luận có lung lay không?'],
    tipsMore: ['Khoảng hở nhân quả → phương án đưa ra **nguyên nhân khác** cho cùng kết quả.', 'Khoảng hở kế hoạch → phương án cho thấy kế hoạch **không khả thi** hoặc có **tác dụng phụ** làm hỏng mục tiêu.'],
    traps: ['Phương án lại củng cố lập luận (đọc vội nên nhầm chiều).', 'Ngoài phạm vi: nói về chi phí, cảm nhận hay nơi khác mà không chạm tới kết luận.'],
    steps: ['Tách bằng chứng và kết luận.', 'Gọi tên khoảng hở (thường: nguyên nhân khác có thể gây ra kết quả này).', 'Chọn phương án phá khoảng hở; kiểm tra: nếu đúng, kết luận có lung lay không?'],
    ex: {
      passage: [['In the two years since Riverton began offering free bus service, ridership has risen 40 percent, and downtown retailers report higher sales.', 'The city council concludes that free bus service has boosted downtown commerce and proposes extending it for another five years.']],
      stem: 'Which of the following, if true, most seriously weakens the council\'s conclusion?',
      options: ['Several other cities that introduced free bus service also saw ridership increase.', 'The cost of operating Riverton\'s bus system has risen since fares were eliminated.', 'Several downtown retailers report that many of their new customers arrived by bus.',
        'During the same two years, a large employer opened offices downtown, bringing three thousand new workers to the area.', 'Most bus riders surveyed said they appreciated no longer having to pay fares.'],
      answer: 3,
      why: [['side', 'Nói về lượng khách xe buýt ở nơi khác, không chạm tới doanh số trung tâm.'], ['scope', 'Chi phí không làm lung lay quan hệ nhân quả.'], ['strengthen', 'Khách mới đi xe buýt tới: củng cố kết luận.'],
        ['ok', 'Nguyên nhân khác: 3.000 người mới có thể giải thích doanh số tăng.'], ['side', 'Cảm nhận của khách không chạm tới doanh số.']]
    }
  },
  {
    id: 'strengthen', task: 'strengthen', group: 'lapluan', n: '9', title: 'Củng cố',
    summary: 'Lấp khoảng hở: loại nguyên nhân khác, hoặc đưa ra nhóm đối chứng.',
    stems: ['Which of the following, if true, most strengthens the argument?', '…provides the most support for the conclusion?'],
    idea: ['Ngược với Làm yếu: tìm dữ kiện làm kết luận **đáng tin hơn**. Cách mạnh nhất là **loại một nguyên nhân khác** hoặc đưa ra **nhóm đối chứng**: nơi không có tác động thì kết quả không đổi.'],
    tipsMore: ['Nhóm đối chứng là vũ khí số một: *ở chi nhánh không áp dụng, năng suất giữ nguyên*.', 'Phương án chỉ lặp lại bằng chứng đã có thì không thêm sức nặng.'],
    traps: ['Phương án lại làm yếu lập luận.', 'Chỉ nhắc lại tiền đề đã có, không thêm sức nặng.'],
    steps: ['Tách bằng chứng và kết luận.', 'Gọi tên khoảng hở (nguyên nhân khác nào có thể giải thích kết quả?).', 'Chọn phương án loại nguyên nhân đó, xác nhận giả định, hoặc thêm đối chứng.'],
    ex: {
      passage: [['A company introduced a four-day workweek at its Hanoi office.', 'Over the next six months, the number of tasks completed per employee rose 12 percent.', 'The company concludes that the shorter week raised productivity.']],
      stem: 'Which of the following, if true, most strengthens the company\'s conclusion?',
      options: ['Employees at the Hanoi office reported higher job satisfaction after the change.', 'At the company\'s other offices, which kept a five-day week, tasks completed per employee did not change over the same period.', 'The four-day week reduced the Hanoi office\'s electricity costs.',
        'During the six months, several employees left the Hanoi office and were replaced by more experienced hires.', 'The Hanoi office had tried a flexible-hours schedule two years earlier.'],
      answer: 1,
      why: [['side', 'Mức hài lòng không chứng minh năng suất tăng do tuần làm ngắn.'], ['ok', 'Nhóm đối chứng: nơi giữ 5 ngày thì không đổi, nên loại bớt nguyên nhân chung (thị trường, mùa vụ).'], ['scope', 'Chi phí điện không chạm tới năng suất.'],
        ['weaken', 'Nguyên nhân khác (người mới giỏi hơn): làm yếu kết luận.'], ['side', 'Chuyện cũ, không liên quan kết quả lần này.']]
    }
  },
  {
    id: 'assumption', task: 'assumption', group: 'lapluan', n: '10', title: 'Giả định',
    summary: 'Gọi tên điều chưa nói ra nhưng phải đúng. Phép thử phủ định: phủ định phương án mà lập luận sụp.',
    stems: ['The argument depends on which of the following assumptions?', 'Which of the following is an assumption on which the argument relies?'],
    idea: ['Giả định là **cây cầu ngầm** nối bằng chứng với kết luận: lập luận không nói ra nhưng cần nó để đứng được.',
      '**Phép thử phủ định**: phủ định phương án. Lập luận sụp thì đó là giả định cần thiết. Lập luận vẫn đứng thì phương án chỉ *đúng*, không *cần thiết*.'],
    tipsMore: ['Giả định cần thiết thường **yếu và hẹp**. Phương án có *all, every, most prefer* thường mạnh hơn mức lập luận cần.'],
    traps: ['Quá mạnh: mạnh hơn mức lập luận thật sự cần.', 'Câu đúng nhưng không cần thiết để nối tiền đề với kết luận.'],
    steps: ['Tách bằng chứng và kết luận.', 'Hỏi: điều gì chưa nói ra nhưng phải đúng để kết luận đứng được?', 'Phủ định từng phương án còn lại: phương án nào bị phủ định mà lập luận sụp thì chọn.'],
    ex: {
      passage: [['Sales of e-books in Vietnam have tripled over the past five years.', 'Therefore, Vietnamese adults are buying more books than they did five years ago.']],
      stem: 'The argument depends on which of the following assumptions?',
      options: ['E-books are cheaper than printed books.', 'Purchases of printed books did not fall by enough to offset the rise in e-book sales.', 'Most Vietnamese adults now prefer e-books to printed books.',
        'E-book sales will continue to rise over the next five years.', 'Every adult who buys an e-book also buys printed books.'],
      answer: 1,
      why: [['side', 'Phủ định (*e-book không rẻ hơn*): lập luận vẫn đứng.'], ['ok', 'Phủ định: sách in giảm đủ để bù lại. Khi đó tổng số sách mua có thể không tăng, lập luận sụp.'], ['strong', 'Lập luận không cần đa số thích e-book.'],
        ['outside', 'Tương lai không liên quan kết luận về hiện tại.'], ['strong', 'Chữ *every* quá mạnh; phủ định nó, lập luận vẫn đứng.']]
    }
  },
  {
    id: 'evaluate', task: 'evaluate', group: 'lapluan', n: '11', title: 'Đánh giá lập luận',
    summary: 'Chọn câu hỏi mà trả lời có hay không đẩy kết luận về hai hướng ngược nhau.',
    stems: ['Which of the following would be most useful to know in evaluating the argument?', 'The answer to which of the following questions would be most helpful in evaluating…?'],
    idea: ['Đáp án là **một câu hỏi về khoảng hở**. Thử cả hai câu trả lời: *có* thì củng cố, *không* thì làm yếu (hoặc ngược lại). Câu hỏi tốt phải cho hai câu trả lời đẩy kết luận về hai hướng ngược nhau.'],
    tipsMore: ['Dạng này thực chất là Làm yếu và Củng cố gộp lại: câu hỏi đúng thường hỏi về **nguyên nhân khác** hoặc về **tính tương đồng** giữa hai nơi được so sánh.'],
    traps: ['Câu hỏi bên lề: trả lời kiểu gì kết luận cũng không đổi.', 'Chú ý cách trình bày (con số, chi phí) thay vì logic.'],
    steps: ['Tìm kết luận, đề xuất hay dự đoán chính.', 'Tìm khoảng hở then chốt cần kiểm tra.', 'Với mỗi phương án, thử trả lời có và không; chọn phương án làm kết luận đổi hướng.'],
    ex: {
      passage: [['To reduce traffic deaths, the province plans to lower the speed limit on Highway 5 from 90 to 70 kilometers per hour.', 'Officials cite a neighboring province, where traffic deaths fell by a third after it lowered its highway speed limit by the same amount.']],
      stem: 'Which of the following would be most useful to know in evaluating the plan\'s likelihood of success?',
      options: ['How many vehicles use Highway 5 each day', 'Whether the neighboring province made other road-safety changes at the same time it lowered its speed limit', 'Whether most drivers would prefer a higher speed limit',
        'How much the new speed-limit signs will cost', 'Whether Highway 5 is the longest highway in the province'],
      answer: 1,
      why: [['side', 'Lưu lượng xe không đổi được đánh giá về tác dụng của giảm tốc độ.'], ['ok', 'Có: tỉnh bên có thể giảm tử vong nhờ biện pháp khác, kế hoạch yếu đi. Không: bằng chứng mạnh hơn.'], ['side', 'Sở thích tài xế không chạm tới hiệu quả.'],
        ['scope', 'Chi phí không chạm tới khả năng thành công.'], ['side', 'Độ dài đường không liên quan.']]
    }
  },
  {
    id: 'boldface', task: 'boldface', group: 'lapluan', n: '12', title: 'Vai trò phần in đậm',
    summary: 'Tìm kết luận chính trước, rồi gọi tên vai trò từng phần in đậm theo đúng thứ tự.',
    stems: ['In the argument, the two portions in boldface play which of the following roles?'],
    idea: ['Đề hỏi **vai trò** của hai phần in đậm trong lập luận, không hỏi chúng đúng hay sai. Mọi vai trò đều được định nghĩa so với **kết luận chính của cả đoạn**, nên tìm kết luận chính trước tiên.'],
    tips: { title: 'Các vai trò hay gặp', cols: ['Vai trò', 'Dấu hiệu'], rows: [
      ['Kết luận chính', '*therefore, thus, clearly*; điều tác giả muốn bạn tin'],
      ['Bằng chứng cho kết luận', 'dữ kiện đi trước hoặc sau *since, because*'],
      ['Quan điểm bị phản bác', '*some argue, it has been claimed*, rồi *however*'],
      ['Bằng chứng cho quan điểm bị phản bác', 'dữ kiện mà phía bên kia dùng']] },
    traps: ['Đúng cả hai vai trò nhưng đảo thứ tự.', 'Nhầm kết luận chính với bằng chứng hay với quan điểm được thuật lại.'],
    steps: ['Tìm kết luận chính của lập luận.', 'Gọi tên vai trò từng phần in đậm bằng lời của mình.', 'Chọn phương án đúng cả hai vai trò, đúng thứ tự.'],
    ex: {
      passage: [['Some economists predict that raising the tobacco tax will sharply reduce smoking among low-income adults.', '**Past tax increases were followed by steep drops in cigarette sales.**', 'However, those drops overstate the effect, since many smokers switched to untaxed, smuggled cigarettes.', '**The tax is therefore likely to reduce recorded sales more than it reduces actual smoking.**']],
      stem: 'In the argument, the two portions in boldface play which of the following roles?',
      options: ['The first is evidence offered for a prediction that the argument calls into question; the second is the argument\'s main conclusion.', 'The first is the argument\'s main conclusion; the second is evidence offered in support of it.',
        'The first is evidence offered for the main conclusion; the second is a consideration that weakens that conclusion.', 'The first is a prediction that the argument rejects; the second is evidence for that prediction.', 'Both are evidence offered in support of the argument\'s main conclusion.'],
      answer: 0,
      why: [['ok', 'Phần 1 là dữ kiện mà phía dự đoán (*Some economists predict…*) dùng; *However* cho thấy tác giả nghi ngờ nó. Phần 2 có *therefore*: kết luận chính.'], ['order', 'Đảo vai trò.'], ['relation', 'Phần 1 hỗ trợ dự đoán bị nghi ngờ, không hỗ trợ kết luận chính.'],
        ['partial', 'Phần 1 là bằng chứng, không phải dự đoán; phần 2 là kết luận.'], ['partial', 'Phần 2 là kết luận, không phải bằng chứng.']]
    }
  },
  {
    id: 'paradox', task: 'paradox', group: 'lapluan', n: '13', title: 'Giải thích nghịch lý',
    summary: 'Không có kết luận. Tìm yếu tố mới khiến cả hai sự kiện có vẻ mâu thuẫn cùng đúng.',
    stems: ['Which of the following, if true, most helps to resolve the apparent discrepancy?', '…most helps to explain the surprising finding?'],
    idea: ['Dạng duy nhất trong họ lập luận **không có kết luận**. Đề cho hai sự kiện có vẻ mâu thuẫn: *A xảy ra, vậy mà B*. Cả hai đều đúng; việc của bạn là tìm yếu tố khiến chúng **cùng đúng được**.'],
    tipsMore: ['Nói rõ mâu thuẫn bằng một câu trước khi đọc phương án: *trộm giảm, vậy mà dân thấy kém an toàn hơn*.', 'Đáp án thường chỉ ra rằng hai sự kiện đo **hai thứ khác nhau** (ở đây: trộm cắp và cảm giác an toàn).'],
    traps: ['Làm mâu thuẫn sâu thêm.', 'Phủ nhận một trong hai sự kiện thay vì dung hòa.'],
    steps: ['Tìm hai sự kiện có vẻ mâu thuẫn.', 'Nói rõ mâu thuẫn: A xảy ra, vậy mà B.', 'Chọn yếu tố mới khiến cả hai cùng đúng.'],
    ex: {
      passage: [['After brighter streetlights were installed on Elm Street, burglaries there fell 30 percent within a year.', 'Yet a survey taken at the end of that year found that Elm Street residents felt less safe at night than they had before the lights were installed.']],
      stem: 'Which of the following, if true, most helps to resolve the apparent discrepancy?',
      options: ['Burglaries in the rest of the city also fell during the same year.', 'The survey was conducted before the new lights were installed.', 'The brighter lights drew late-night crowds from nearby bars, and residents reported more noise and street arguments.',
        'Most Elm Street residents say they support keeping the new lights.', 'In most cities, many burglaries are never reported to the police.'],
      answer: 2,
      why: [['side', 'Không giải thích vì sao dân thấy kém an toàn.'], ['deny', 'Trái với đề (khảo sát làm cuối năm): phủ nhận một sự kiện.'], ['ok', 'Trộm giảm và dân thấy kém an toàn cùng đúng: cảm giác bất an đến từ đám đông và ồn ào, không phải từ trộm.'],
        ['deepen', 'Dân ủng hộ đèn càng làm mâu thuẫn khó hiểu hơn.'], ['side', 'Nói chung về mọi thành phố, không giải thích thay đổi ở Elm Street.']]
    }
  },

  /* ================= 3. Ôn nhanh ================= */
  { id: 'on-nhanh', group: 'on', n: '★', title: 'Ôn nhanh 13 dạng', summary: 'Một trang: nhận diện, cách làm, bẫy của từng dạng. Liếc trước giờ thi.', cheat: true }
];

/** Bảng ôn nhanh: [số, tên, cách làm, bẫy]. */
export const RC_CHEAT = [
  ['1', 'Ý chính', 'Tự tóm 1 câu; kiểm tra động từ và phạm vi', 'Quá hẹp, quá mạnh'],
  ['2', 'Chi tiết', 'Quay lại đúng chỗ; đáp án là paraphrase', 'Chép đúng chữ nhưng sai quan hệ'],
  ['3', 'Suy luận', 'Ghép 2–3 câu, tìm điều bắt buộc đúng', 'Suy quá xa; *always, all, any*'],
  ['4', 'Chức năng', 'Đọc câu ngay trước; bỏ X đi thì bài mất gì?', 'Tóm nội dung thay vì vai trò'],
  ['5', 'Thái độ', 'Gạch từ đánh giá của tác giả; hướng + mức độ', 'Quá gắt; sai đối tượng'],
  ['6', 'Nghĩa từ', 'Che từ, tự điền trước', 'Nghĩa thông dụng'],
  ['7', 'Chọn câu', 'Tách mô tả thành yếu tố; xét mọi câu', 'Khớp một phần; câu bên cạnh'],
  ['8', 'Làm yếu', 'Phá khoảng hở: nguyên nhân khác', 'Lại củng cố; chi phí, cảm nhận'],
  ['9', 'Củng cố', 'Lấp khoảng hở: loại nguyên nhân khác, đối chứng', 'Lặp lại bằng chứng'],
  ['10', 'Giả định', 'Phép thử phủ định', 'Quá mạnh'],
  ['11', 'Đánh giá', 'Thử trả lời có/không: hai hướng ngược nhau', 'Câu hỏi bên lề'],
  ['12', 'In đậm', 'Tìm kết luận chính trước; gọi tên vai trò', 'Đảo thứ tự'],
  ['13', 'Nghịch lý', 'Yếu tố mới khiến cả hai cùng đúng', 'Phủ nhận một sự kiện']
];

/** Từ tín hiệu: bản đồ của bài. */
export const RC_SIGNALS = [
  ['however, yet, but, although', 'Đổi hướng: ý sau mới là ý chính'],
  ['for instance, for example', 'Ví dụ cho nhận định ngay trước'],
  ['admittedly, granted, while', 'Thừa nhận một điểm yếu'],
  ['thus, therefore, so', 'Kết luận'],
  ['moreover, in addition', 'Cùng hướng, thêm ý']
];

export const lessonById = (id) => RC_LESSONS.find((l) => l.id === id) || null;
