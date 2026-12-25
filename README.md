# Giọng đọc và hình thầy cô của Phòng nói New Tran

Trang Phòng nói lấy các file này qua jsDelivr: `https://cdn.jsdelivr.net/gh/anhb7740-wq/New-Tran-Speaking-App@giong-1/`

- `anna/`: giọng nữ, tiếng Anh Mỹ, có cả câu mẫu, bài mẫu và trang Mẹo thi. `ben/`: giọng nam, tiếng Anh Anh, chỉ có câu hỏi. Câu nào giọng thầy chưa có thì trang tự lấy giọng cô. Mỗi câu một file mp3, tên file tính từ chính câu đó (hàm `maCau` trong trang).
- `moc.json` trong mỗi thư mục: mốc nhép môi của từng câu.
- `hinh/`: hình cô Linh, cô Sophie, thầy Minh, thầy Daniel. Cô Anna và thầy Ben nằm sẵn trong trang.

Giọng đọc tạo bằng Kokoro (giấy phép Apache 2.0). Thêm câu: đẩy file mp3 mới và `moc.json` mới vào nhánh này, rồi mở `https://purge.jsdelivr.net/gh/anhb7740-wq/New-Tran-Speaking-App@giong-1/anna/moc.json` để làm mới bộ nhớ đệm. Sửa lại một câu đã có thì mở thêm địa chỉ purge của đúng file mp3 đó.
