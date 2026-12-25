/** @OnlyCurrentDoc */ // chỉ xin quyền trên đúng bảng này, không phải mọi bảng tính
// ===================== SỔ MÃ KÍCH HOẠT – PHÒNG NÓI NEW TRAN =====================
// Gắn trong một Google Sheet riêng của thầy cô. Mỗi dòng là một mã, mỗi mã chỉ chạy trên một máy tại một thời điểm.
// Sửa trực tiếp trong bảng được: khóa mã, đặt ngày hết hạn, ghi tên học sinh. Menu "Mã học sinh" để tạo mã và gỡ máy.
// Bảng "Giáo viên": mỗi giáo viên được cấp phép một dòng, có dòng chữ chạy riêng. Khóa một giáo viên thì mọi mã học sinh của họ ngừng chạy.
// Trạng thái "Mọi máy": mã chủ của thầy cô, vào được trên mọi máy, không giới hạn số lần đổi. Không gửi cho học sinh.
// Hộp nhận bài, Máy chấm: để trống thì dùng của chủ sổ. Giáo viên khác nên điền địa chỉ của họ để bài và lượt chấm không dồn về chủ sổ.

const TEN_BANG = 'Mã kích hoạt';
const COT = ['Mã', 'Họ tên', 'Lớp', 'Trạng thái', 'Hết hạn', 'Máy đang dùng', 'Kích hoạt lúc', 'Dùng gần nhất', 'Đã đổi máy', 'Mã máy', 'Giáo viên'];
const BANG_GV = 'Giáo viên';
const COT_GV = ['Mã giáo viên', 'Họ tên', 'Dòng chữ chạy', 'Trạng thái', 'Hết hạn', 'Hộp nhận bài', 'Máy chấm'];
// Giáo viên đầu tiên là chủ sổ. Học sinh không ghi mã giáo viên thì tính của người này
const CHU_SO = ['Mr. Tân Trần Ngọc', '★ Mr. Tân Trần Ngọc – Xuân Phú lower secondary school ★'];
const TRANG_THAI = ['Mở', 'Khóa', 'Mọi máy'];
const DOI_TOI_DA = 2;     // học sinh tự đổi máy tối đa mấy lần trong 30 ngày
const SAI_TOI_DA = 8;     // nhập sai mấy lần thì phải đợi 10 phút
const CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // bỏ I, L, O, 0, 1 cho khỏi nhìn nhầm

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Mã học sinh')
    .addItem('Tạo mã mới…', 'taoMa').addItem('Thêm giáo viên…', 'themGv').addItem('Tạo mã chủ (mọi máy)', 'taoMaChu').addSeparator()
    .addItem('Gỡ máy khỏi mã đang chọn', 'goMay')
    .addItem('Khóa mã đang chọn', 'khoaMa').addItem('Mở lại mã đang chọn', 'moMa').addToUi();
}

// Chạy MỘT LẦN trong trình soạn mã để tạo bảng và cấp quyền
function caiDat() { bang_(); bangGv_(); console.log('Đã tạo bảng. Giờ vào Triển khai > Tùy chọn triển khai mới > Ứng dụng web.'); }

function bang_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(TEN_BANG);
  if (!sh) {
    sh = ss.insertSheet(TEN_BANG, 0);
    sh.getRange(1, 1, 1, COT.length).setValues([COT]).setFontWeight('bold').setBackground('#e3eee8');
    sh.setFrozenRows(1);
    sh.getRange('A:C').setNumberFormat('@');
    sh.getRange('J:J').setNumberFormat('@');
    chonTrangThai_(sh);
    sh.getRange('E2:E').setNumberFormat('dd/MM/yyyy');
    sh.getRange('G2:H').setNumberFormat('dd/MM/yyyy HH:mm');
    sh.hideColumns(10);
  }
  return sh;
}

function chonTrangThai_(sh) { sh.getRange('D2:D').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TRANG_THAI, true).build()); }

function bangGv_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(BANG_GV);
  if (!sh) {
    sh = ss.insertSheet(BANG_GV, 1);
    sh.getRange(1, 1, 1, COT_GV.length).setValues([COT_GV]).setFontWeight('bold').setBackground('#e3eee8');
    sh.setFrozenRows(1);
    sh.getRange('D2:D').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Mở', 'Khóa'], true).build());
    sh.getRange('E2:E').setNumberFormat('dd/MM/yyyy');
    sh.getRange(2, 1, 1, COT_GV.length).setValues([[maNgauNhien_('GV'), CHU_SO[0], CHU_SO[1], 'Mở', '', '', '']]);
  }
  return sh;
}
// Tìm giáo viên theo mã. Mã trống: lấy chủ sổ ở dòng 2
function timGv_(ma) {
  const sh = bangGv_(), n = sh.getLastRow() - 1, ds = sh.getRange(2, 1, n, COT_GV.length).getValues(), can = chuan_(ma);
  const i = can ? ds.findIndex(function (r) { return chuan_(r[0]) === can; }) : 0;
  if (i < 0) return null;
  const d = ds[i];
  return { hang: i + 2, ma: d[0], ten: String(d[1]), chu: String(d[2]), hop: String(d[5]).trim(), cham: String(d[6]).trim(),
    khoa: String(d[3]).trim() === 'Khóa', hetHan: quaHan_(d[4]) };
}
const quaHan_ = function (ngay) { return ngay instanceof Date && Date.now() > ngay.getTime() + 86400000; }; // dùng được hết ngày ghi trong bảng

// ===================== TRANG HỌC SINH HỎI SỔ MÃ =====================
function doGet() { return ContentService.createTextOutput('✅ Sổ mã New Tran đang chạy'); }

function doPost(e) {
  const khoa = LockService.getScriptLock();
  try {
    khoa.waitLock(20000);
    return traLoi_(xuLy_(JSON.parse(e.postData.contents)));
  } catch (loi) {
    console.error(loi);
    return traLoi_({ ok: false, code: 'loi' });
  } finally { khoa.releaseLock(); }
}

function xuLy_(bai) {
  const may = String(bai.may || '').slice(0, 60), ma = chuan_(bai.ma), kho = CacheService.getScriptCache();
  if (may.length < 8) return { ok: false, code: 'loi' };
  if (Number(kho.get('sai_' + may) || 0) >= SAI_TOI_DA) return { ok: false, code: 'cho' };

  const nhapSai = function () { kho.put('sai_' + may, String(Number(kho.get('sai_' + may) || 0) + 1), 600); return { ok: false, code: 'sai_ma' }; };
  if (bai.viec === 'gv_xem' || bai.viec === 'gv_chu') { // giáo viên xem hoặc đổi dòng chữ chạy của mình
    const gv = ma.length >= 8 ? timGv_(ma) : null;
    if (!gv) return nhapSai();
    if (gv.khoa) return { ok: false, code: 'khoa' };
    if (gv.hetHan) return { ok: false, code: 'het_han' };
    if (bai.viec === 'gv_chu') { gv.chu = sach_(bai.chu, 160); bangGv_().getRange(gv.hang, 3).setValue(gv.chu); }
    return { ok: true, ten: gv.ten, chu: gv.chu };
  }
  const sh = bang_(), hang = timHang_(sh, ma);
  if (!hang) return nhapSai();
  const o = sh.getRange(hang, 1, 1, COT.length), d = o.getValues()[0], nay = new Date();
  if (String(d[3]).trim() === 'Khóa') return { ok: false, code: 'khoa' };
  if (quaHan_(d[4])) return { ok: false, code: 'het_han' };
  const cua = timGv_(d[10]);
  if (!cua || cua.khoa || cua.hetHan) return { ok: false, code: 'gv_khoa' };

  const mayCu = String(d[9] || ''), moiMay = String(d[3]).trim() === 'Mọi máy';
  if (moiMay && (bai.viec === 'kiem_tra' || bai.viec === 'kich_hoat')) { // mã chủ: không gắn máy, chỉ ghi lần dùng gần nhất
    if (!(d[7] instanceof Date) || nay - d[7] > 3600000 || bai.viec === 'kich_hoat') { sh.getRange(hang, 6).setValue(sach_(bai.loaiMay, 40)); sh.getRange(hang, 8).setValue(nay); }
    return { ok: true, ma: d[0], ten: String(d[1]), lop: String(d[2]), chu: cua.chu, hop: cua.hop, cham: cua.cham };
  }
  if (bai.viec === 'kiem_tra') {
    if (mayCu !== may) return { ok: false, code: 'may_khac' };
    if (!(d[7] instanceof Date) || nay - d[7] > 3600000) sh.getRange(hang, 8).setValue(nay); // ghi tối đa mỗi giờ một lần
    return { ok: true, ma: d[0], ten: String(d[1]), lop: String(d[2]), chu: cua.chu, hop: cua.hop, cham: cua.cham };
  }
  if (bai.viec !== 'kich_hoat') return { ok: false, code: 'loi' };

  if (mayCu && mayCu !== may) {
    if (bai.doi !== true) return { ok: false, code: 'may_khac' };
    const moc = nay.getTime() - 30 * 86400000;
    const lan = nhatKy_(hang, sh).filter(function (t) { return t > moc; });
    if (lan.length >= DOI_TOI_DA) return { ok: false, code: 'doi_qua' };
    lan.push(nay.getTime());
    ghiNhatKy_(ma, lan);
    d[8] = lan.length + ' lần trong 30 ngày';
  }
  if (mayCu !== may) { d[6] = nay; d[9] = may; }
  if (!d[1]) d[1] = sach_(bai.ten, 60); // thầy cô chưa ghi tên thì lấy tên học sinh nhập
  if (!d[2]) d[2] = sach_(bai.lop, 20);
  d[3] = 'Mở'; d[5] = sach_(bai.loaiMay, 40); d[7] = nay;
  o.setValues([d]);
  return { ok: true, ma: d[0], ten: String(d[1]), lop: String(d[2]), chu: cua.chu, hop: cua.hop, cham: cua.cham };
}

function timHang_(sh, ma) {
  const n = sh.getLastRow() - 1;
  if (n < 1 || ma.length < 8) return 0;
  const i = sh.getRange(2, 1, n, 1).getValues().findIndex(function (r) { return chuan_(r[0]) === ma; });
  return i < 0 ? 0 : i + 2;
}
const chuan_ = function (s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
// Chữ học sinh gõ không được biến thành công thức trong bảng
const sach_ = function (s, dai) { return String(s || '').replace(/[\r\n\t]+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, dai); };
const nhatKy_ = function (hang, sh) { return JSON.parse(PropertiesService.getScriptProperties().getProperty('doi_' + chuan_(sh.getRange(hang, 1).getValue())) || '[]'); };
const ghiNhatKy_ = function (ma, lan) { PropertiesService.getScriptProperties().setProperty('doi_' + ma, JSON.stringify(lan)); };
const traLoi_ = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };

// ===================== MENU CHO THẦY CÔ =====================
function taoMa() {
  const ui = SpreadsheetApp.getUi();
  const h = ui.prompt('Tạo mã mới', 'Gõ: khối, số mã, ngày hết hạn, mã giáo viên. Hai mục sau không bắt buộc.\nVí dụ: 8, 40, 31/05/2027\nMã cho giáo viên khác: 8, 40, 31/05/2027, GV-ABCD-EFGH', ui.ButtonSet.OK_CANCEL);
  if (h.getSelectedButton() !== ui.Button.OK) return;
  const p = h.getResponseText().split(',').map(function (x) { return x.trim(); });
  const khoi = Number(p[0]), so = Number(p[1]), n = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(p[2] || '');
  if (!(khoi >= 6 && khoi <= 9) || !(so >= 1 && so <= 200) || (p[2] && !n)) return ui.alert('Chưa đúng. Gõ như ví dụ: 8, 40, 31/05/2027');
  const gv = timGv_(p[3]);
  if (!gv) return ui.alert('Không có mã giáo viên này trong bảng "' + BANG_GV + '".');
  themMa_(khoi, so, n ? new Date(Number(n[3]), Number(n[2]) - 1, Number(n[1])) : '', gv.ma);
  ui.alert('Đã tạo ' + so + ' mã lớp ' + khoi + ' cho ' + gv.ten + ' ở cuối bảng.');
}
function themGv() {
  const ui = SpreadsheetApp.getUi(), h = ui.prompt('Thêm giáo viên', 'Gõ tên và trường, ví dụ: Ms. Lan Nguyễn – Trường THCS ABC', ui.ButtonSet.OK_CANCEL);
  const ten = sach_(h.getResponseText(), 80);
  if (h.getSelectedButton() !== ui.Button.OK || !ten) return;
  const sh = bangGv_(), ma = maNgauNhien_('GV');
  sh.getRange(sh.getLastRow() + 1, 1, 1, COT_GV.length).setValues([[ma, ten, '★ ' + ten + ' ★', 'Mở', '', '', '']]);
  ui.alert('Mã giáo viên của ' + ten + ': ' + ma + '. Họ dùng mã này để tự đổi dòng chữ chạy trong trang.');
}
// Mã của riêng thầy cô: cố định, dùng ở máy nào cũng được. Đã có thì chỉ nhắc lại, không tạo thêm
function taoMaChu() {
  const sh = bang_(), ui = SpreadsheetApp.getUi(), n = sh.getLastRow() - 1;
  chonTrangThai_(sh);
  const cu = n > 0 ? sh.getRange(2, 1, n, 4).getValues().filter(function (r) { return /^CHU/.test(chuan_(r[0])); })[0] : null;
  if (cu) return ui.alert('Mã chủ của thầy cô: ' + cu[0] + ' (đang ở trạng thái ' + cu[3] + ').');
  const ma = maNgauNhien_('CHU'), chu = timGv_('');
  sh.getRange(sh.getLastRow() + 1, 1, 1, COT.length).setValues([[ma, chu.ten, '', 'Mọi máy', '', '', '', '', '', '', chu.ma]]);
  ui.alert('Mã chủ của thầy cô: ' + ma + '. Mã này vào được trên mọi máy, đừng gửi cho học sinh. Lộ mã thì sửa mã trong ô hoặc đổi trạng thái thành Khóa.');
}
// Ví dụ NT8-7KQ4-MX2P. Utilities.getUuid lấy số ngẫu nhiên mạnh, khó đoán hơn Math.random
function maNgauNhien_(dau) {
  const bam = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
  const c = bam.slice(0, 8).map(function (b) { return CHU[(b + 256) % 256 % CHU.length]; }).join('');
  return dau + '-' + c.slice(0, 4) + '-' + c.slice(4);
}
function themMa_(khoi, so, han, gv) {
  const sh = bang_(), co = new Set(sh.getRange(1, 1, Math.max(1, sh.getLastRow()), 1).getValues().map(function (r) { return r[0]; })), hang = [];
  while (hang.length < so) {
    const ma = maNgauNhien_('NT' + khoi);
    if (co.has(ma)) continue;
    co.add(ma); hang.push([ma, '', '', 'Mở', han, '', '', '', '', '', gv || '']);
  }
  sh.getRange(sh.getLastRow() + 1, 1, so, COT.length).setValues(hang);
}
function tungMa_(viec) {
  const sh = SpreadsheetApp.getActiveSheet(), r = sh.getActiveRange();
  if (sh.getName() !== TEN_BANG || r.getRow() < 2) return SpreadsheetApp.getUi().alert('Chọn dòng của mã trong bảng "' + TEN_BANG + '" trước.');
  for (let h = r.getRow(); h <= r.getLastRow(); h++) if (sh.getRange(h, 1).getValue()) viec(sh, h);
}
function goMay() {
  tungMa_(function (sh, h) {
    ghiNhatKy_(chuan_(sh.getRange(h, 1).getValue()), []);
    [6, 7, 9, 10].forEach(function (c) { sh.getRange(h, c).setValue(''); });
  });
}
function khoaMa() { tungMa_(function (sh, h) { sh.getRange(h, 4).setValue('Khóa'); }); }
function moMa() { tungMa_(function (sh, h) { sh.getRange(h, 4).setValue(/^CHU/.test(chuan_(sh.getRange(h, 1).getValue())) ? 'Mọi máy' : 'Mở'); }); }
