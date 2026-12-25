# Phòng nói New Tran

Trang luyện nói và thi thử với giáo viên ảo, một file `index.html`. Nền là bản `9942172` (nhánh `claude/quirky-lamport-4p79c8`).

## Thêm trong bản này

| Phần | Cách chạy |
|---|---|
| Đề 10 câu hỏi nhanh | Chỉ lớp 8, 9. Một câu làm quen (không chấm), rồi 9 câu, mỗi câu 60 giây, nghe lại 1 lần. Chọn "Như đề thật" (3 chủ đề, mỗi chủ đề dễ, vừa, khó) hoặc một mức xuyên suốt |
| Câu hỏi và câu mẫu 3 mức | Đề 10 câu: 54 câu lớp 8 và 54 câu lớp 9 (`BANK`). Theo chủ đề: 162 câu của 6 chủ đề học kỳ 1 lớp 6, 7, 8 (`SAMPLES`, `LEVELS`) |
| Lớp 6, 7 | Giữ kiểu cũ. Khi luyện tập thêm chọn mức Dễ, Vừa, Khó và xem câu mẫu |
| Lớp 9 | 17 đề nói dài lấy từ kho NewTran-G9, cách thi giống lớp 8 |
| Theo tiêu chí giám khảo | Đếm lý do, ví dụ, từ nối, lặp lại, dừng lâu trên lời máy đã nghe. Tính trong trang, không tốn lượt chấm |
| Soát âm thanh | Báo câu không có tiếng hoặc nói quá nhỏ trước khi nộp (`TOO_QUIET`) |
| Tải ảnh phiếu chấm | Nút ở trang kết quả, cả bài mới chấm lẫn bài xem lại. Vẽ trên máy (`drawSheet`), lấy lại HTML của `noteHtml`, xếp cột thành một ảnh gần vuông (`splitColumns`) vì Zalo thu nhỏ theo cạnh dài. Điện thoại có thêm nút "Gửi ảnh vào Zalo" mở bảng chia sẻ của máy. App lớp 6, 7 dùng cùng cách |
| Mã kích hoạt | `LICENSE_URL` trống thì ai cũng vào được. Điền địa chỉ `/exec` của `ma-kich-hoat/Code.gs` thì phải có mã |
| Chữ chạy | Mặc định là `MARQUEE`. Có mã thì lấy dòng của giáo viên trong sổ mã |

Phần 1 đổi từ 30 lên 60 giây mỗi câu.

## Lưu ý khi gộp

- Câu của đề 10 câu mang số `n` 1-5, 7-10 vì máy chấm hiểu câu 6 là bài nói dài. Số hiện cho học sinh và ghi vào phiếu là `no`.
