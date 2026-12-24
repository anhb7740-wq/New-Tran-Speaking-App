# Hộp nhận bài – New Tran

Khi học sinh bấm **Nộp bài cho GV** (đủ 10 câu) hoặc **Gửi thầy cô ... câu đã nói** (chưa đủ câu), app gửi một bản về Google Drive của thầy cô:

- bản ghi âm MP3 (các câu nối thành một file, phần mô tả file ghi mỗi câu bắt đầu ở phút nào);
- phiếu chấm dạng Google Tài liệu, có đủ 4 phần: đánh giá tổng quan, transcript và sửa lỗi, bản nâng cấp có dịch nghĩa, từ nên luyện thêm;
- một email báo có bài mới, kèm hai đường link.

File nằm trong thư mục `New Tran - Bài nói học sinh / Lớp ...` và để **riêng tư**, chỉ chủ Drive mở được. Cách nộp bài cũ vẫn chạy như trước.

Phiếu chấm cần có [máy chấm điểm](../may-cham-diem/README.md).

**Chấm bù:** bài nào về Drive mà chưa có phiếu (hết lượt, rớt mạng, học sinh đóng trang sớm) thì được xếp hàng chờ. Google tự kiểm tra mỗi 5 phút: còn lượt thì có phiếu sau khoảng 4–10 phút, hết lượt thì chấm tiếp sau 7 giờ sáng hôm sau. Chấm xong có email "[Đã chấm bù]". Bài chấm bù cũng dùng lượt miễn phí của ngày hôm đó.

**Giới hạn nộp:** mỗi học sinh nộp tối đa 2 lần mỗi ngày, tính theo họ tên + lớp, đếm lại lúc 0 giờ. Gửi lại đúng bài vừa rồi do mạng hỏng thì không tính thêm. Đổi số lần ở `TOI_DA_MOI_HS` trong `Code.gs`, và sửa lời báo `het_lan` trong `index.html`.

## Cài đặt (làm một lần, nên dùng máy tính)

1. Đăng nhập đúng tài khoản Google muốn nhận bài, vào https://script.google.com và bấm **Dự án mới**.
2. Xóa hết mã có sẵn, dán toàn bộ nội dung file [`Code.gs`](Code.gs). Nếu mã đang dùng địa chỉ máy chấm khác thì sửa dòng `MAY_CHAM`. Bấm lưu.
3. Ở thanh công cụ phía trên, chọn hàm **caiDat** rồi bấm **Chạy** và cấp quyền. Google sẽ cảnh báo ứng dụng chưa được xác minh, vì đây là mã tự cài: bấm **Nâng cao** rồi chọn đi tới dự án. Mã cần quyền Drive (lưu file), Tài liệu (tạo phiếu), gửi email (báo bài mới), kết nối ra ngoài (gọi máy chấm) và tự chạy theo giờ (chấm bù).
4. Bấm **Triển khai → Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**, rồi đặt:
   - Thực thi bằng tên: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai** (để học sinh không phải đăng nhập Google)
5. Chép địa chỉ có đuôi `/exec`, mở thử trên trình duyệt. Thấy **✅ Hộp nhận bài New Tran đang chạy** và **✅ Chấm bù: đã bật** là được.
6. Mở `index.html`, dán địa chỉ đó vào dòng:

```js
const DRIVE_BOX_URL = "https://script.google.com/macros/s/xxxx/exec";
```

### Cập nhật mã mới mà giữ nguyên địa chỉ

1. Mở lại đúng dự án cũ, thay hết mã bằng nội dung `Code.gs` mới, bấm lưu.
2. Chọn hàm **caiDat**, bấm **Chạy**, cấp quyền nếu được hỏi.
3. Vào **Triển khai → Quản lý các lần triển khai**, bấm hình bút chì ở bản đang chạy, mục Phiên bản chọn **Phiên bản mới**, rồi bấm **Triển khai**. Đừng tạo triển khai mới vì địa chỉ sẽ đổi.
4. Mở lại địa chỉ `/exec`, phải thấy đủ hai dòng ✅.

## Lưu ý

- Địa chỉ này nằm trong mã của trang web nên người lạ có thể gửi file vào. Mã chỉ cho **thêm** file, không cho đọc hay xóa, và nhận tối đa 200 bài mỗi ngày (đổi ở `TOI_DA_MOI_NGAY`).
- Không muốn nhận email thì đổi `GUI_EMAIL` thành `false`.
- Phiếu do AI chấm, thầy cô nên xem lại trước khi gửi phụ huynh.
- Học sinh cần giữ trang mở đến khi thấy "✅ Đã gửi bản ghi âm và phiếu chấm về Drive".
