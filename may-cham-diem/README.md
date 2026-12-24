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

Mở `https://<địa chỉ máy chấm>.workers.dev/kiem-tra`. Thấy 3 dòng ✅ là dùng được (dòng ➖ Claude là phần không bắt buộc).

### Bước 3. Nối vào app

Mở `index.html`, tìm dòng sau và dán địa chỉ máy chấm vào giữa hai dấu nháy:

```js
const AI_GRADER_URL = "https://newtran-cham-diem.xxxx.workers.dev";
```

## Lượt miễn phí

- Cloudflare tặng 10.000 đơn vị AI (neuron) mỗi ngày cho cả tài khoản, tính lại lúc 7 giờ sáng giờ Việt Nam.
- Một bài đủ 10 câu (khoảng 3 phút nói) ước tính tốn 350–450 đơn vị, tức khoảng 22–28 bài mỗi ngày cho tất cả học sinh cộng lại.
- Học sinh nói câu nào chấm câu đó, không cần đủ 10 câu. Bấm chấm nhiều lần thì tốn thêm một chút, vì mỗi lần máy viết lại phần nhận xét chung; câu đã nghe và đã nhận xét thì không làm lại.
- Hết lượt thì app báo học sinh quay lại hôm sau. Ở gói Workers Free, Cloudflare không tự trừ tiền.
- Xem đã dùng bao nhiêu: trang Cloudflare, mục **Workers AI**.

## Cập nhật máy chấm

Nếu cài bằng nút **Deploy to Cloudflare**, Cloudflare đã tạo một kho GitHub riêng và máy chấm chạy từ kho đó. Muốn cập nhật thì chép `worker.js` mới vào kho riêng ấy, sửa ở đây sẽ không có tác dụng.

## Tùy chọn: cho Claude chấm phần nội dung

Claude chỉ đọc chữ và hình, **không nghe được ghi âm**. Vì vậy phần nghe và chấm phát âm vẫn do Cloudflare làm, còn Claude chấm ngữ pháp, từ vựng, đúng ý và viết nhận xét, sửa lỗi, gợi ý.

1. Vào https://platform.claude.com, tạo một API key.
2. Mở Worker `newtran-cham-diem` trên Cloudflare, vào phần cài đặt biến và secret, thêm một mục loại **Secret** tên `ANTHROPIC_API_KEY`, dán key vào rồi lưu và Deploy.
3. Muốn đổi loại Claude thì thêm biến thường `CLAUDE_MODEL`. Không thêm thì dùng `claude-opus-5-6`.
4. Mở lại trang `/kiem-tra`, dòng Claude phải là ✅.

Không dán key vào `index.html`, vào GitHub hay gửi qua tin nhắn: ai có key đều tiêu được tiền của tài khoản.

Chi phí ước tính cho một bài 10 câu (chưa đo thực tế):

| `CLAUDE_MODEL` | Một bài | 20 bài mỗi ngày, 30 ngày |
| --- | --- | --- |
| `claude-opus-5-6` | khoảng 0,11 USD | khoảng 66 USD |
| `claude-sonnet-5-6` | khoảng 0,055 USD | khoảng 33 USD |
| `claude-haiku-5-5` | khoảng 0,003 USD | khoảng 2 USD |

- Claude API không có gói miễn phí, mua ít nhất 5 USD. Gói Claude Max, Ultra và Team được tặng tiền API mỗi tháng, [cách nhận](https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers).
- Địa chỉ máy chấm là công khai, nên hãy đặt mức chi tối đa trong Claude Console và để tắt chế độ tự nạp tiền.
- Hết tiền hoặc Claude lỗi thì bản miễn phí tự chấm thay.
- App có học sinh dưới 18 tuổi dùng thì cần làm theo [quy định của Anthropic](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors).
