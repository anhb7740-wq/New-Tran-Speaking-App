// ===================== HỘP NHẬN BÀI – NEW TRAN =====================
// Chạy trong tài khoản Google của thầy cô. Khi học sinh bấm "Nộp bài cho GV":
//   1. Lưu bản ghi âm MP3 vào Drive:  New Tran - Bài nói học sinh / Lớp 7A / ...
//   2. Lưu phiếu chấm (Google Tài liệu) cạnh bản ghi âm
//   3. Gửi email báo cho chính thầy cô, kèm hai đường link
// Mọi file để riêng tư, chỉ tài khoản này mở được.

const TEN_THU_MUC = 'New Tran - Bài nói học sinh';
const GUI_EMAIL = true;          // đổi thành false nếu không muốn nhận email
const TOI_DA_MOI_NGAY = 200;     // chặn người lạ gửi rác làm đầy Drive
const TOI_DA_BYTE = 20 * 1024 * 1024;

function doGet() {
  thuMucGoc_();
  return HtmlService.createHtmlOutput('<h2>✅ Hộp nhận bài New Tran đang chạy</h2><p>Bài mới sẽ nằm trong thư mục "' + TEN_THU_MUC + '" trên Drive của thầy cô.</p>');
}

function doPost(e) {
  try {
    const bai = JSON.parse(e.postData.contents);
    if (!/^[A-Za-z0-9-]{8,60}$/.test(bai.ma || '')) throw new Error('Thiếu mã bài nộp');
    bai.ten = sach_(bai.ten, 60);
    bai.lop = sach_(bai.lop, 20);
    bai.chuDe = sach_(bai.chuDe, 80) || 'Speaking';
    if (!bai.ten || !bai.lop) throw new Error('Thiếu tên hoặc lớp');

    if (bai.viec === 'ghi_am') return traLoi_(luuGhiAm_(bai));
    if (bai.viec === 'phieu') return traLoi_(luuPhieu_(bai));
    throw new Error('Không rõ yêu cầu');
  } catch (loi) {
    console.error(loi);
    return traLoi_({ ok: false, loi: String(loi && loi.message || loi) });
  }
}

// ===================== 1. GHI ÂM =====================
function luuGhiAm_(bai) {
  return motLan_('ghiam_' + bai.ma, function () {
    khoaChung_(demTrongNgay_);
    const laMp3 = bai.loai !== 'wav';
    const bytes = Utilities.base64Decode(String(bai.data || ''));
    if (bytes.length < 1000 || bytes.length > TOI_DA_BYTE) throw new Error('File ghi âm không hợp lệ');
    const blob = Utilities.newBlob(bytes, laMp3 ? 'audio/mpeg' : 'audio/wav', tenBai_(bai) + (laMp3 ? '.mp3' : '.wav'));
    const file = thuMucLop_(bai.lop).createFile(blob);
    file.setDescription('Vị trí từng câu: ' + chu_(bai.moc).slice(0, 400)); // ví dụ: Câu 1 0:00, Câu 2 0:08
    return { ok: true, link: file.getUrl() };
  });
}

// ===================== 2. PHIẾU CHẤM =====================
function luuPhieu_(bai) {
  return motLan_((bai.phieu ? 'phieu_' : 'chuacham_') + bai.ma, function () {
    const ghiAm = JSON.parse(CacheService.getScriptCache().get('ghiam_' + bai.ma) || '{}');
    if (!ghiAm.link) throw new Error('Chưa có bản ghi âm của bài này');
    let link = '';
    if (bai.phieu) {
      const doc = DocumentApp.create('Phiếu chấm - ' + tenBai_(bai));
      vietPhieu_(doc.getBody(), bai);
      doc.saveAndClose();
      const file = DriveApp.getFileById(doc.getId());
      file.moveTo(thuMucLop_(bai.lop));
      link = file.getUrl();
    }
    baoEmail_(bai, ghiAm.link, link);
    return { ok: true };
  });
}

function vietPhieu_(body, bai) {
  const p = bai.phieu, H = DocumentApp.ParagraphHeading;
  const tq = p.overview || {}, diem = p.scores || {};
  const cau = (Array.isArray(p.answers) ? p.answers : []).slice(0, 10);

  body.appendParagraph('PHIẾU NHẬN XÉT ĐÁNH GIÁ BÀI NÓI').setHeading(H.HEADING1).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendParagraph('Học sinh: ' + bai.ten + ' | Lớp: ' + bai.lop + ' | Chủ đề: ' + bai.chuDe).editAsText().setBold(true).setItalic(true);

  body.appendParagraph('1. Đánh Giá Tổng Quan').setHeading(H.HEADING2);
  dong_(body, 'Điểm AI (tham khảo): ', so_(p.total) + '/10. Phát âm ' + so_(diem.pronunciation) + ', trôi chảy ' + so_(diem.fluency) +
    ', ngữ pháp ' + so_(diem.grammar) + ', từ vựng ' + so_(diem.vocabulary) + ', đúng ý ' + so_(diem.relevance) + '.');
  bang_(body, ['Tiêu chí', 'Nhận xét'], [
    ['Nội dung', chu_(tq.content || p.summary)],
    ['Từ vựng', chu_(tq.vocabulary)],
    ['Ngữ pháp', chu_(tq.grammar)],
    ['Phát âm & độ trôi chảy', chu_(tq.pronunciation)]
  ], 0);

  body.appendParagraph('2. Transcript Gốc Nhận Xét Và Sửa Lỗi').setHeading(H.HEADING2);
  cau.forEach(function (c) {
    body.appendParagraph('Question ' + Number(c.n) + '. ' + chu_(c.question)).setHeading(H.HEADING3);
    if (!c.said) { dong_(body, 'Nhận xét: ', 'Máy chưa nghe rõ câu này, thầy cô nghe lại bản ghi âm giúp con.'); return; }
    dong_(body, 'Transcript gốc: ', chu_(c.said));
    dong_(body, 'Nhận xét: ', chu_(c.comment));
    if (c.errors && c.errors.length) {
      bang_(body, ['Câu/cụm trong bài nói', 'Gợi ý sửa'], c.errors.slice(0, 3).map(function (x) {
        return [chu_(x.wrong), chu_(x.right) + (x.why ? '\n' + chu_(x.why) : '')];
      }));
    }
  });

  body.appendParagraph('3. Bản Nâng Cấp Câu Trả Lời').setHeading(H.HEADING2);
  cau.forEach(function (c) {
    if (!c.better) return;
    body.appendParagraph('Question ' + Number(c.n)).setHeading(H.HEADING3);
    dong_(body, 'Bản nâng cấp: ', chu_(c.better));
    if (c.better_vi) dong_(body, 'Dịch nghĩa: ', chu_(c.better_vi));
  });

  body.appendParagraph('4. Từ Và Cụm Từ Nên Luyện Thêm').setHeading(H.HEADING2);
  body.appendParagraph((p.practice || []).slice(0, 12).map(chu_).join('; ') + '.');
  (p.tips || []).slice(0, 3).forEach(function (t) { body.appendListItem(chu_(t)).setGlyphType(DocumentApp.GlyphType.BULLET); });
  body.appendParagraph('Phiếu do AI chấm tự động từ bản ghi âm. Thầy cô xem lại trước khi gửi phụ huynh.').editAsText().setItalic(true);
}

function dong_(body, nhan, noiDung) {
  const t = body.appendParagraph(nhan + noiDung).setHeading(DocumentApp.ParagraphHeading.NORMAL).editAsText();
  t.setBold(false).setBold(0, nhan.length - 1, true);
}

function bang_(body, dau, hang, cotDam) {
  const bang = body.appendTable([dau].concat(hang));
  for (let c = 0; c < dau.length; c++) bang.getCell(0, c).setBackgroundColor('#e0f7ff').editAsText().setBold(true);
  if (cotDam !== undefined) for (let h = 1; h <= hang.length; h++) bang.getCell(h, cotDam).editAsText().setBold(true);
}

// ===================== 3. EMAIL BÁO =====================
function baoEmail_(bai, linkGhiAm, linkPhieu) {
  if (!GUI_EMAIL) return;
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: '[Bài nói mới] ' + bai.ten + ' - Lớp ' + bai.lop + (linkPhieu ? ' - ' + so_(bai.phieu.total) + '/10' : ''),
      body: 'Chủ đề: ' + bai.chuDe + '\n\nNghe bản ghi âm: ' + linkGhiAm + '\n' +
        (linkPhieu ? 'Xem phiếu chấm: ' + linkPhieu : 'Bài này máy chưa chấm được, thầy cô nghe và chấm giúp.')
    });
  } catch (loi) { console.error(loi); } // không gửi được email thì bài vẫn đã nằm trong Drive
}

// ===================== TIỆN ÍCH =====================
// App gửi lại do mạng chập chờn thì không tạo file trùng.
// Chỉ khóa lúc ghi danh, nên cả lớp nộp cùng lúc vẫn lưu song song được.
function motLan_(khoa, lam) {
  const cache = CacheService.getScriptCache();
  for (let i = 0; i < 90; i++) {
    const cu = khoaChung_(function () {
      const c = cache.get(khoa);
      if (!c) cache.put(khoa, 'dang_lam', 300);
      return c;
    });
    if (!cu) {
      try {
        const kq = lam();
        cache.put(khoa, JSON.stringify(kq), 21600); // nhớ 6 giờ
        return kq;
      } catch (loi) { cache.remove(khoa); throw loi; }
    }
    if (cu !== 'dang_lam') return JSON.parse(cu);
    Utilities.sleep(1000); // lần gửi trước đang làm dở, đợi kết quả của nó
  }
  throw new Error('Máy đang bận');
}

function khoaChung_(lam) {
  const khoa = LockService.getScriptLock();
  khoa.waitLock(30000);
  try { return lam(); } finally { khoa.releaseLock(); }
}

function demTrongNgay_() {
  const kho = PropertiesService.getScriptProperties();
  const ngay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd');
  const cu = (kho.getProperty('dem') || '').split(':');
  const so = cu[0] === ngay ? Number(cu[1]) : 0;
  if (so >= TOI_DA_MOI_NGAY) throw new Error('Hôm nay đã nhận đủ ' + TOI_DA_MOI_NGAY + ' bài');
  kho.setProperty('dem', ngay + ':' + (so + 1));
}

function thuMucGoc_() { return timHoacTao_(DriveApp.getRootFolder(), TEN_THU_MUC); }
function thuMucLop_(lop) {
  return khoaChung_(function () { return timHoacTao_(thuMucGoc_(), 'Lớp ' + lop.toUpperCase().replace(/^LỚP\s*/, '')); });
}
function timHoacTao_(cha, ten) {
  const co = cha.getFoldersByName(ten);
  return co.hasNext() ? co.next() : cha.createFolder(ten);
}

function tenBai_(bai) {
  return bai.ten + ' - ' + bai.chuDe + ' - ' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', "dd-MM-yyyy HH'h'mm");
}

function chu_(s) { return String(s === null || s === undefined ? '' : s).slice(0, 4000); }
function so_(n) { return typeof n === 'number' && isFinite(n) ? String(n).replace('.', ',') : '-'; }
function sach_(s, dai) { return String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, dai); }
function traLoi_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
