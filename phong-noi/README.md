# Phòng nói New Tran

Trang luyện nói và thi thử với giáo viên ảo, làm theo cách hoạt động của ICorrect. Chỉ một file `index.html`, dùng chung máy chấm và hộp nhận bài với các app luyện nói. Không sửa gì ở các app đó.

## Có gì

| Chức năng | Cách chạy |
|---|---|
| Giáo trình | Lớp 6, 7 và 8, mỗi lớp 12 chủ đề, mỗi chủ đề 10 câu chia 3 phần, lấy nguyên từ app cũ |
| Giáo viên ảo | Cô Anna (giọng Mỹ), thầy Ben (giọng Anh), đọc bằng giọng có sẵn của máy học sinh |
| Luyện tập | Nghe hỏi, bấm nói, nghe lại, chấm ngay từng câu, nói lại bao nhiêu lần cũng được. Không gửi cho thầy cô |
| Thi thử | Hỏi xong tự ghi âm, có đồng hồ, câu hỏi không hiện chữ, Phần 2 có 1 phút chuẩn bị. Xong thì nghe lại rồi Nộp bài làm |
| Kết quả | Điểm 5 tiêu chí, gạch lỗi trong lời nói, câu mẫu, nghe lại cả buổi phỏng vấn, lưu 40 bài gần nhất trên máy |
| Thầy cô ra đề | Gõ câu hỏi, nhận đường link. Cả đề nằm trong link nên không cần máy chủ |

## Các con số chỉnh được

Ở đầu phần `<script>` của `index.html`: `TIMES` cho lớp 6, 7 (trả lời 30 giây, 2 phút, 1 phút, chuẩn bị 1 phút), `TIMES_8` cho lớp 8 (nháp 5 phút, nói 3 phút), `REPLAYS`, `PRACTICE_PER_DAY`. Các mức của lớp 6, 7 do app tự đặt, chưa đối chiếu được với ICorrect.

## Dạng thi lớp 8

Chọn Thi thử ở lớp 8 thì mặc định chỉ làm Phần 2, theo dạng trình bày: nghe đề, 5 phút viết nháp (chưa ghi âm), rồi nói tối đa 3 phút (có ghi âm). Bấm "Bắt đầu nói" sớm cũng được. Hết 5 phút thì giáo viên mời nói, đọc xong máy mới ghi. Vẫn chọn được "Cả bài" 10 câu. Nháp chỉ nằm trên màn hình, không gửi đi đâu.

Khi luyện tập, đồng hồ nháp hết giờ thì chờ học sinh bấm, không tự ghi.

Máy chấm có mức riêng cho lớp 8 (13-14 tuổi, A2, bài nói 2-3 phút, sửa tối đa 6 lỗi). Phiếu trong Drive in đủ các lỗi này khi `hop-nhan-bai/Code.gs` bản mới đã được dán vào Google Script.

## Lượt chấm

Chung 10.000 lượt miễn phí mỗi ngày với mọi app. Bài thi tính vào giới hạn 2 lần nộp mỗi học sinh mỗi ngày của hộp nhận bài. Phần luyện tập giới hạn 20 câu mỗi máy mỗi ngày, bài nói 3 phút tính là 4 câu.

## Nguồn tham khảo về ICorrect

Dựa trên bài giới thiệu và hướng dẫn công khai (VnExpress, BMyC, Sở GD&ĐT Ninh Bình, trang khóa học công khai trên icorrect.vn, trong đó khóa số 5 "Tài Năng TK 2026" là luyện thi Olympic Tài năng tiếng Anh, chủ đề học kỳ 1 lớp 8). **Chưa** đối chiếu với video hướng dẫn `Kbi5a1ibZ60`, vì YouTube chặn máy chủ, và chưa xem được phòng luyện nói vì phải đăng nhập.
