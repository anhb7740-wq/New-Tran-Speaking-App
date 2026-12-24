# Hộp nhận bài – New Tran

Khi học sinh bấm **Nộp bài cho GV**, app gửi thêm một bản về Google Drive của thầy cô:

- bản ghi âm MP3 (10 câu nối thành một file, phần mô tả file ghi mỗi câu bắt đầu ở phút nào);
- phiếu chấm dạng Google Tài liệu, có đủ 4 phần: đánh giá tổng quan, transcript và sửa lỗi, bản nâng cấp có dịch nghĩa, từ nên luyện thêm;
- một email báo có bài mới, kèm hai đường link.

File nằm trong thư mục `New Tran - Bài nói học sinh / Lớp ...` và để **riêng tư**, chỉ chủ Drive mở được. Cách nộp bài cũ vẫn chạy như trước.

Phiếu chấm cần có [máy chấm điểm](../may-cham-diem/README.md). Chưa có máy chấm, hoặc hôm đó hết lượt, thì bản ghi âm vẫn về Drive.

## Cài đặt (làm một lần, nên dùng máy tính)

1. Đăng nhập đúng tài khoản Google muốn nhận bài, vào https://script.google.com và bấm **Dự án mới**.
2. Xóa hết mã có sẵn, dán toàn bộ nội dung file [`Code.gs`](Code.gs), bấm lưu.
3. Bấm **Triển khai → Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**, rồi đặt:
   - Thực thi bằng tên: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai** (để học sinh không phải đăng nhập Google)
4. Bấm **Triển khai** và cấp quyền. Google sẽ cảnh báo ứng dụng chưa được xác minh, vì đây là mã tự cài: bấm **Nâng cao** rồi chọn đi tới dự án. Mã cần quyền Drive (lưu file), Tài liệu (tạo phiếu) và gửi email (báo bài mới).
5. Chép địa chỉ có đuôi `/exec`, mở thử trên trình duyệt. Thấy **✅ Hộp nhận bài New Tran đang chạy** là được.
6. Mở `index.html`, dán địa chỉ đó vào dòng:

```js
const DRIVE_BOX_URL = "https://script.google.com/macros/s/xxxx/exec";
```

Sau này sửa `Code.gs` thì vào **Triển khai → Quản lý các lần triển khai**, sửa bản đang chạy và chọn phiên bản mới, để địa chỉ không đổi.

## Lưu ý

- Địa chỉ này nằm trong mã của trang web nên người lạ có thể gửi file vào. Mã chỉ cho **thêm** file, không cho đọc hay xóa, và nhận tối đa 200 bài mỗi ngày (đổi ở `TOI_DA_MOI_NGAY`).
- Không muốn nhận email thì đổi `GUI_EMAIL` thành `false`.
- Phiếu do AI chấm, thầy cô nên xem lại trước khi gửi phụ huynh.
- Học sinh cần giữ trang mở đến khi thấy "✅ Đã gửi bản ghi âm và phiếu chấm về Drive".
