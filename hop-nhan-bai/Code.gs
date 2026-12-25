// ===================== HỘP NHẬN BÀI – NEW TRAN =====================
// Chạy trong tài khoản Google của thầy cô. Khi học sinh nộp bài:
//   1. Lưu bản ghi âm MP3 vào Drive:  New Tran - Bài nói học sinh / Lớp 7A / ...
//   2. Lưu phiếu chấm (Google Tài liệu) cạnh bản ghi âm
//   3. Gửi email báo cho chính thầy cô, kèm hai đường link
//   4. Bài nào chưa có phiếu (hết lượt, rớt mạng, đóng trang sớm) thì tự chấm bù sau
// Mọi file để riêng tư, chỉ tài khoản này mở được.

const TEN_THU_MUC = 'New Tran - Bài nói học sinh';
const MAY_CHAM = 'https://newtran-cham-diem.anhb7740.workers.dev';
const GUI_EMAIL = true;          // đổi thành false nếu không muốn nhận email
const TOI_DA_MOI_NGAY = 200;     // chặn người lạ gửi rác làm đầy Drive
const TOI_DA_MOI_HS = 2; // mỗi học sinh (họ tên + lớp) nộp tối đa mấy lần một ngày. Đổi số thì sửa cả lời báo het_lan trong index.html
const TOI_DA_BYTE = 20 * 1024 * 1024;

// Chạy hàm này MỘT LẦN trong trình soạn mã để cấp quyền và bật chấm bù
function caiDat() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'chamBu') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('chamBu').timeBased().everyMinutes(5).create();
  thuMucGoc_();
  console.log('Đã bật chấm bù. Giờ vào Triển khai > Quản lý các lần triển khai để cập nhật phiên bản mới.');
}

function daBatChamBu_() {
  return ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'chamBu'; });
}

function doGet() {
  return ContentService.createTextOutput('✅ Hộp nhận bài New Tran đang chạy\n' +
    (daBatChamBu_() ? '✅ Chấm bù: đã bật, đang có ' + hangCho_().length + ' bài chờ phiếu' : '➖ Chấm bù: chưa bật. Mở mã này trong Google Script, chọn hàm caiDat rồi bấm Chạy.'));
}

function doPost(e) {
  try {
    const bai = JSON.parse(e.postData.contents);
    if (!/^[A-Za-z0-9-]{8,60}$/.test(bai.ma || '')) throw new Error('Thiếu mã bài nộp');
    delete bai.luc; delete bai.chamBu; // hai mục này chỉ máy tự ghi
    bai.ten = sach_(bai.ten, 60);
    bai.lop = sach_(bai.lop, 20);
    bai.chuDe = sach_(bai.chuDe, 80) || 'Speaking';
    if (!bai.ten || !bai.lop) throw new Error('Thiếu tên hoặc lớp');
    bai.khoi = /^[6-9]$/.test(bai.khoi) ? Number(bai.khoi) : 7; // khối lớp, để chấm bù đúng mức
    bai.soCau = Math.min(10, Math.max(1, Math.round(Number(bai.soCau)) || 10));
    bai.tongCau = Math.min(10, Math.max(bai.soCau, Math.round(Number(bai.tongCau)) || 10)); // đề có mấy câu, trang cũ không gửi thì là 10

    if (bai.viec === 'con_lan') return traLoi_({ ok: true, con: Math.max(0, TOI_DA_MOI_HS - (soLanNop_().hs[khoaHs_(bai)] || 0)) });
    if (bai.viec === 'ghi_am') return traLoi_(luuGhiAm_(bai));
    if (bai.viec === 'phieu') return traLoi_(luuPhieu_(bai));
    throw new Error('Không rõ yêu cầu');
  } catch (loi) {
    console.error(loi);
    return traLoi_({ ok: false, code: loi && loi.code, loi: String(loi && loi.message || loi) });
  }
}

// ===================== 1. GHI ÂM =====================
function luuGhiAm_(bai) {
  return motLan_('ghiam_' + bai.ma, function () {
    const con = khoaChung_(function () { return demHocSinh_(bai, 1); });
    try {
      khoaChung_(demTrongNgay_);
      const laMp3 = bai.loai !== 'wav';
      const bytes = Utilities.base64Decode(String(bai.data || ''));
      if (bytes.length < 1000 || bytes.length > TOI_DA_BYTE) throw new Error('File ghi âm không hợp lệ');
      const blob = Utilities.newBlob(bytes, laMp3 ? 'audio/mpeg' : 'audio/wav', tenBai_(bai) + (laMp3 ? '.mp3' : '.wav'));
      const file = thuMucLop_(bai.lop).createFile(blob);
      file.setDescription('Vị trí từng câu: ' + chu_(bai.moc).slice(0, 400)); // ví dụ: Câu 1 0:00, Câu 2 0:08
      xepHang_(bai, file);
      return { ok: true, link: file.getUrl(), con: con };
    } catch (loi) { // lưu hỏng thì trả lại lần nộp cho học sinh
      khoaChung_(function () { demHocSinh_(bai, -1); });
      throw loi;
    }
  });
}

// ===================== 2. PHIẾU CHẤM =====================
function luuPhieu_(bai) {
  return motLan_((bai.phieu ? 'phieu_' : 'chuacham_') + bai.ma, function () {
    const cho = docCho_(bai.ma);
    const link = cho ? cho.link : JSON.parse(CacheService.getScriptCache().get('ghiam_' + bai.ma) || '{}').link;
    if (!link) throw new Error('Chưa có bản ghi âm của bài này');
    if (!bai.phieu) { // máy chưa chấm được: để trong hàng chờ
      const bu = !!cho && daBatChamBu_();
      baoEmail_(bai, link, bu ? 'Bài này chưa có phiếu chấm. Máy sẽ tự chấm bù ' + (bai.hetLuot ? 'sáng mai (hôm nay đã hết lượt miễn phí)' : 'trong ít phút') + ' và gửi email báo thầy cô.'
        : 'Bài này máy chưa chấm được, thầy cô nghe và chấm giúp.');
      return { ok: true, bu: bu };
    }
    const doc = DocumentApp.create('Phiếu chấm - ' + tenBai_(bai));
    vietPhieu_(doc.getBody(), bai);
    doc.saveAndClose();
    const file = DriveApp.getFileById(doc.getId());
    file.moveTo(thuMucLop_(bai.lop));
    boCho_(bai.ma);
    baoEmail_(bai, link, 'Xem phiếu chấm: ' + file.getUrl());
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
  const daNoi = cau.filter(function (c) { return c.said; }).length;
  dong_(body, 'Điểm AI (tham khảo): ', so_(p.total) + '/10, chấm trên ' + daNoi + '/' + tongCau_(bai) + ' câu. Phát âm ' + so_(diem.pronunciation) + ', trôi chảy ' + so_(diem.fluency) +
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
    if (c.errors && c.errors.length) { // máy chấm đã giới hạn: bài nói dài lớp 8 tối đa 6 lỗi, còn lại tối đa 3
      bang_(body, ['Câu/cụm trong bài nói', 'Gợi ý sửa'], c.errors.slice(0, 6).map(function (x) {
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
function baoEmail_(bai, linkGhiAm, loiNhan) {
  if (!GUI_EMAIL) return;
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: (bai.chamBu ? '[Đã chấm bù] ' : '[Bài nói mới] ') + bai.ten + ' - Lớp ' + bai.lop + (bai.soCau < tongCau_(bai) ? ' - ' + bai.soCau + '/' + tongCau_(bai) + ' câu' : '') +
        (bai.phieu ? ' - ' + so_(bai.phieu.total) + ' điểm' : ''),
      body: 'Chủ đề: ' + bai.chuDe + '\n\nNghe bản ghi âm: ' + linkGhiAm + '\n' + loiNhan
    });
  } catch (loi) { console.error(loi); } // không gửi được email thì bài vẫn đã nằm trong Drive
}

// ===================== 4. CHẤM BÙ =====================
// Google tự chạy hàm này mỗi 5 phút. Không có bài chờ thì dừng ngay, không tốn lượt chấm.
function chamBu() {
  const kho = PropertiesService.getScriptProperties(), batDau = Date.now();
  if (Number(kho.getProperty('nghi_den') || 0) > batDau) return; // hôm nay hết lượt rồi
  const cho = hangCho_().filter(function (b) { return batDau - b.luc > 3 * 60000; }); // có thể app còn đang chấm
  if (!cho.length) return;
  const cache = CacheService.getScriptCache();
  if (cache.get('dang_cham_bu')) return; // lượt trước chưa xong, tránh chấm trùng
  cache.put('dang_cham_bu', '1', 360);
  try { chamHangCho_(cho, kho, batDau); } finally { cache.remove('dang_cham_bu'); }
}

function chamHangCho_(cho, kho, batDau) {
  for (let i = 0; i < cho.length && Date.now() - batDau < 3 * 60000; i++) { // Google chỉ cho chạy 6 phút một lần
    const bai = cho[i];
    if (!docCho_(bai.ma)) continue; // app vừa gửi phiếu xong
    try {
      const file = DriveApp.getFileById(bai.file);
      if (file.isTrashed()) { boCho_(bai.ma); continue; } // thầy cô đã xóa bài này
      const phieu = chamFile_(bai, file.getBlob().getBytes());
      if (phieu) { luuPhieu_(Object.assign({}, bai, { phieu: phieu, chamBu: true })); boCho_(bai.ma); }
      else thoiCham_(bai, 'Máy không nghe thấy tiếng nói trong bài này, thầy cô nghe lại giúp.');
    } catch (loi) {
      console.error(bai.ma, loi);
      if (loi.hetLuot) { // lượt mới có lúc 0 giờ quốc tế, tức 7 giờ sáng Việt Nam
        kho.setProperty('nghi_den', String((Math.floor(Date.now() / 86400000) + 1) * 86400000 + 5 * 60000));
        return;
      }
      if (!docCho_(bai.ma)) continue; // trong lúc đó app đã gửi phiếu, đừng xếp lại hàng
      bai.lan = (bai.lan || 0) + 1;
      if (bai.lan >= 36) thoiCham_(bai, 'Máy đã thử nhiều lần mà chưa chấm được bài này, thầy cô nghe và chấm giúp.');
      else ghiCho_(bai); // câu nào nghe được rồi thì lần sau khỏi nghe lại
    }
  }
}

function chamFile_(bai, bytes) {
  // Cắt từng câu ra khỏi file chung rồi cho máy nghe, mỗi lượt 5 câu
  const cau = bai.cau.filter(function (c) { return !c.silent; });
  const canNghe = cau.filter(function (c) { return !c.nghe; }); // app nghe rồi thì dùng luôn
  for (let i = 0; i < canNghe.length; i += 5) {
    const nhom = canNghe.slice(i, i + 5);
    goiMay_(nhom.map(function (c) {
      let doan = bytes.slice(c.tu, c.den);
      if (bai.loai === 'wav') doan = dauWav_(bytes, doan.length).concat(doan);
      return { url: '/nghe?type=' + bai.loai + '&khoi=' + (bai.khoi || 7), noiDung: Utilities.base64Encode(doan) };
    })).forEach(function (kq, j) { nhom[j].nghe = gonNghe_(kq); });
  }
  const daNoi = cau.filter(function (c) { return c.nghe.text; });
  if (!daNoi.length) return null;

  const kq = goiMay_([{ url: '/cham', noiDung: JSON.stringify({
    khoi: bai.khoi || 7,
    topic: bai.chuDe,
    items: daNoi.map(function (c) {
      return { n: c.n, question: c.question, text: c.nghe.text, seconds: c.seconds, pauses: c.pauses, clarity: c.nghe.pronunciation };
    })
  }) }])[0];

  // Cùng cách tính điểm với app
  const trungBinh = function (muc) {
    let tong = 0, giay = 0;
    daNoi.forEach(function (c) {
      if (typeof c.nghe[muc] !== 'number') return;
      tong += c.nghe[muc] * c.seconds; giay += c.seconds;
    });
    return giay ? tong / giay : null;
  };
  const nua = function (n) { return Math.round(n * 2) / 2; };
  const phatAm = trungBinh('pronunciation'), troiChay = trungBinh('fluency');
  const diem = Object.assign({}, kq.scores, { fluency: troiChay === null ? kq.scores.fluency : (troiChay + kq.scores.fluency) / 2 });
  if (phatAm !== null) diem.pronunciation = phatAm;
  const muc = Object.keys(diem);
  const total = nua(muc.reduce(function (t, k) { return t + diem[k]; }, 0) / muc.length);
  muc.forEach(function (k) { diem[k] = nua(diem[k]); });
  return {
    total: total, scores: diem, summary: kq.summary, overview: kq.overview, tips: kq.tips, practice: kq.practice,
    answers: bai.cau.map(function (c) {
      const nhanXet = kq.answers.filter(function (a) { return a.n === c.n; })[0];
      return Object.assign({ n: c.n, question: c.question, said: (c.nghe && c.nghe.text) || '' }, nhanXet);
    })
  };
}

function goiMay_(ds) {
  return UrlFetchApp.fetchAll(ds.map(function (x) {
    return { url: MAY_CHAM + x.url, method: 'post', contentType: 'text/plain;charset=utf-8', payload: x.noiDung, muteHttpExceptions: true };
  })).map(function (r) {
    let kq;
    try { kq = JSON.parse(r.getContentText()); } catch (e) { throw new Error('Máy chấm trả lời lạ: ' + r.getResponseCode()); }
    if (!kq.ok) { const loi = new Error('Máy chấm: ' + kq.code); loi.hetLuot = kq.code === 'het_luot'; throw loi; }
    return kq;
  });
}

// Mỗi câu WAV cần phần đầu file riêng: chép từ file chung rồi sửa độ dài
function dauWav_(bytes, dai) {
  const dau = bytes.slice(0, 44);
  [[4, dai + 36], [40, dai]].forEach(function (o) {
    for (let i = 0; i < 4; i++) dau[o[0] + i] = (o[1] >> (8 * i)) << 24 >> 24; // byte của Google có dấu: -128 đến 127
  });
  return dau;
}

// Chỉ giữ những gì cần để chấm
function gonNghe_(n) {
  if (!n || typeof n.text !== 'string') return undefined;
  const so = function (v) { return typeof v === 'number' && isFinite(v) ? Math.min(10, Math.max(0, v)) : null; };
  return { text: n.text.slice(0, 3000), pronunciation: so(n.pronunciation), fluency: so(n.fluency) };
}

// Google chỉ cho mỗi mục 9 KB: bài nói dài thì bỏ phần đã nghe, lúc chấm bù nghe lại
function ghiCho_(bai) {
  const kho = PropertiesService.getScriptProperties(), khoa = 'cho_' + bai.ma;
  const du = JSON.stringify(bai);
  try {
    if (Utilities.newBlob(du).getBytes().length < 8500) { kho.setProperty(khoa, du); return; }
  } catch (loi) { console.warn(loi); } // kho đầy: thử lại bản gọn
  kho.setProperty(khoa, JSON.stringify(bai, function (k, v) { return k === 'nghe' ? undefined : v; }));
}

function xepHang_(bai, file) {
  try {
    const cau = (Array.isArray(bai.cau) ? bai.cau : []).slice(0, 10).map(function (c) {
      return { n: Math.round(Number(c.n)), question: chu_(c.question).slice(0, 200), seconds: Number(c.seconds) || 0, pauses: Number(c.pauses) || 0, silent: !!c.silent, tu: Math.round(Number(c.tu)), den: Math.round(Number(c.den)), nghe: gonNghe_(c.nghe) };
    }).filter(function (c) { return c.n >= 1 && c.n <= 10 && c.tu >= 0 && c.den > c.tu; });
    if (!cau.length) return;
    ghiCho_({
      ma: bai.ma, ten: bai.ten, lop: bai.lop, khoi: bai.khoi, chuDe: bai.chuDe, soCau: bai.soCau, tongCau: bai.tongCau, loai: bai.loai === 'wav' ? 'wav' : 'mp3',
      file: file.getId(), link: file.getUrl(), luc: Date.now(), cau: cau
    });
  } catch (loi) { console.error(loi); } // không xếp hàng được thì bản ghi âm vẫn đã lưu
}

function hangCho_() {
  const tatCa = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(tatCa).filter(function (k) { return k.indexOf('cho_') === 0; })
    .map(function (k) { return JSON.parse(tatCa[k]); })
    .sort(function (a, b) { return a.luc - b.luc; });
}
function docCho_(ma) { return JSON.parse(PropertiesService.getScriptProperties().getProperty('cho_' + ma) || 'null'); }
function boCho_(ma) { PropertiesService.getScriptProperties().deleteProperty('cho_' + ma); }
function thoiCham_(bai, loiNhan) { boCho_(bai.ma); baoEmail_(bai, bai.link, loiNhan); }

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

// Đếm số lần nộp của từng học sinh trong ngày. Chỉ giữ mã rút gọn, không giữ tên; sang ngày mới tự xóa
function soLanNop_() {
  const ngay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd');
  const so = JSON.parse(PropertiesService.getScriptProperties().getProperty('nop') || '{}');
  return so.ngay === ngay ? so : { ngay: ngay, hs: {} };
}
function khoaHs_(bai) { // "nguyễn văn nam", "Nguyễn  Văn Nam" hay "7a", "Lớp 7 A" đều là một
  const lop = bai.lop.normalize('NFC').toLowerCase().replace(/^lớp/, '').replace(/\s+/g, '');
  const chu = bai.khoi + '|' + lop + '|' + bai.ten.normalize('NFC').toLowerCase();
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, chu, Utilities.Charset.UTF_8)).slice(0, 10);
}
function demHocSinh_(bai, them) {
  const so = soLanNop_(), khoa = khoaHs_(bai), n = (so.hs[khoa] || 0) + them;
  if (n > TOI_DA_MOI_HS) throw Object.assign(new Error('Hôm nay học sinh này đã nộp đủ ' + TOI_DA_MOI_HS + ' lần'), { code: 'het_lan' });
  so.hs[khoa] = Math.max(0, n);
  PropertiesService.getScriptProperties().setProperty('nop', JSON.stringify(so));
  return TOI_DA_MOI_HS - n;
}

function thuMucGoc_() { return timHoacTao_(DriveApp.getRootFolder(), TEN_THU_MUC); }
function thuMucLop_(lop) {
  return khoaChung_(function () { return timHoacTao_(thuMucGoc_(), 'Lớp ' + lop.toUpperCase().replace(/^LỚP\s*/, '')); });
}
function timHoacTao_(cha, ten) {
  const co = cha.getFoldersByName(ten);
  return co.hasNext() ? co.next() : cha.createFolder(ten);
}

function tongCau_(bai) { return bai.tongCau || 10; } // bài xếp hàng từ bản cũ chưa có mục này
function tenBai_(bai) {
  return bai.ten + ' - ' + bai.chuDe + (bai.soCau < tongCau_(bai) ? ' (' + bai.soCau + ' câu)' : '') + ' - ' + Utilities.formatDate(new Date(bai.luc || Date.now()), 'Asia/Ho_Chi_Minh', "dd-MM-yyyy HH'h'mm");
}

function chu_(s) { return String(s === null || s === undefined ? '' : s).slice(0, 4000); }
function so_(n) { return typeof n === 'number' && isFinite(n) ? String(n).replace('.', ',') : '-'; }
function sach_(s, dai) { return String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, dai); }
function traLoi_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
