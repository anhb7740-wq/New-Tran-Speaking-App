# Máy chấm điểm nói – New Tran

Phần này nghe bài nói của học sinh, chấm điểm và sửa lỗi cho thẻ **Bước 4** trong app.
Chạy trên Cloudflare Workers gói miễn phí, không cần API key, không cần thẻ ngân hàng, không lưu ghi âm.

## Cài đặt

### Bước 1. Tạo máy chấm

**Cách nhanh:** bấm nút dưới đây, đăng nhập Cloudflare (tạo tài khoản miễn phí nếu chưa có), kết nối GitHub rồi bấm **Create and deploy**.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/anhb7740-wq/New-Tran-Speaking-App/tree/main/may-cham-diem)

**Cách thủ công** (nếu nút trên không chạy):

1. Vào https://dash.cloudflare.com, mở **Workers & Pages**, bấm **Create application** và tạo một Worker mới, đặt tên `newtran-cham-diem`.
2. Mở **Edit code**, xóa hết mã có sẵn, dán toàn bộ nội dung file [`worker.js`](worker.js) rồi bấm **Deploy**.
3. Trong phần **Bindings** của Worker, thêm **Workers AI**, đặt tên biến đúng là `AI` (hai chữ in hoa).

### Bước 2. Kiểm tra

Mở `https://<địa chỉ máy chấm>.workers.dev/kiem-tra`. Thấy 3 dòng ✅ là dùng được.

### Bước 3. Nối vào app

Mở `index.html`, tìm dòng sau và dán địa chỉ máy chấm vào giữa hai dấu nháy:

```js
const AI_GRADER_URL = "https://newtran-cham-diem.xxxx.workers.dev";
```

## Lượt miễn phí

- Cloudflare tặng 10.000 đơn vị AI (neuron) mỗi ngày cho cả tài khoản, tính lại lúc 7 giờ sáng giờ Việt Nam.
- Một bài đủ 10 câu (khoảng 3 phút nói) ước tính tốn 300–400 đơn vị, tức khoảng 25–30 bài mỗi ngày cho tất cả học sinh cộng lại.
- Hết lượt thì app báo học sinh quay lại hôm sau. Ở gói Workers Free, Cloudflare không tự trừ tiền.
- Xem đã dùng bao nhiêu: trang Cloudflare, mục **Workers AI**.
