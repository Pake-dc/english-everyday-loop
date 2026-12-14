# Task 18 — Sửa lỗi dư Part ở kỹ năng Viết

**Trạng thái:** QC — chờ chủ dự án thử cảm nhận thật.

## Bối cảnh

Chủ dự án gửi ảnh tham khảo (`layout tham khao/Ảnh màn hình 2026-12-10 lúc 21.27.48.png`,
thực chất là màn hình kỹ năng Nghe — 4 Part gọn gàng) để đối chiếu, và báo "kỹ năng Viết"
hiện lỗi hiển thị dư Part. Cùng lúc, `Source de thi/Source App/Writing.docx` xác nhận: Viết
chỉ có **4 Part** (Part 1 Viết cấp độ từ, Part 2 Viết văn bản ngắn, Part 3 Ba phần văn bản,
Part 4 Viết thư) — giống hệt cấu trúc 4 Part của Nghe/Đọc/Nói.

Kiểm tra lại code thì thấy đúng là có lỗi — giống hệt vấn đề đã sửa ở Nói (task 16, item 4):
danh sách Part của kỹ năng Viết hiện ra **9 mục** thay vì 4:
- Phần 1-4 (đúng, dữ liệu đề thi thật)
- "Viết theo hình" (`w5`) — luôn **0 chủ đề**, là Part chết chưa có ảnh nguồn, để sẵn hạ
  tầng chờ bổ sung sau nhưng lại bị hiện ra như 1 Part thật.
- "Thư viện Club: Phần 1/2/3/4" (`wc1`-`wc4`, 35+47+38+50 = 170 chủ đề "Thư viện Club" từ
  task 9) — bị tách thành 4 Part riêng thay vì gộp vào đúng Part 1-4 tương ứng của nó.

## Đã sửa

- `src/App.tsx` — `partsOf()`: gộp chung danh sách mã bị ẩn khỏi danh sách Part thành
  `MERGED_PARTS = ['s5', 'w5', 'wc1', 'wc2', 'wc3', 'wc4']` (trước chỉ có `s5`). Kỹ năng Viết
  giờ chỉ còn đúng 4 Part trong danh sách, giống Nghe/Đọc/Nói.
- `src/data.ts` — tổng quát hoá cách gộp đã dùng cho Nói (s5→s2) thành bảng
  `MERGE_EXTRA: { s2: 's5', w1: 'wc1', w2: 'wc2', w3: 'wc3', w4: 'wc4' }`: mở màn hình chủ đề
  của Part 1-4 Viết sẽ tự động nối thêm đúng 35/47/38/50 chủ đề "Thư viện Club" tương ứng vào
  cuối danh sách — nội dung "Thư viện Club" không mất đi, chỉ không còn là 1 Part riêng gây
  nhầm "dư Part" nữa.
- `w5` ("Viết theo hình") giữ nguyên không đổi — vẫn là hạ tầng chờ ảnh nguồn như trước (xem
  comment sẵn có trong `loadPartData`), chỉ không còn hiện ra trong danh sách Part vì luôn có
  0 chủ đề.

## Kiểm tra

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1608 id, không đổi
  số liệu — đây là sửa cách hiển thị, không đổi dữ liệu).
- Test bằng Chrome headless (CDP):
  - Kỹ năng Viết: danh sách Part giờ đúng 4 mục (Phần 1-4), không còn "Viết theo hình" hay
    "Thư viện Club: Phần ...".
  - Mở Phần 1: topic list có cả club từ đề thi thật (Debate Club, Computer Club...) **và**
    club từ Thư viện (Beautiful Homes Club, Book Club...) cùng 1 màn hình, bấm vào club chỉ
    có trong Thư viện (ví dụ "Book Club") chạy đúng, hiện đúng nội dung "Thư viện Club · Part
    1 viết cấp độ từ", 0 lỗi console.
  - Kỹ năng Nói: vẫn đúng 4 Part như trước (không bị ảnh hưởng bởi thay đổi chung này).

## Lưu ý cho chủ dự án: quy trình đối chiếu nội dung "Suu tam" với "Source App"

Chủ dự án yêu cầu: nội dung từ `Source de thi/Suu tam` (sưu tầm thêm) khi tìm thấy chủ đề/
cấu trúc tương tự nội dung đã có trong `Source de thi/Source App` (nguồn gốc chính thức) thì
sắp xếp tương ứng vào, làm phong phú thêm bài luyện tập — khác với quy tắc "bỏ nếu trùng hoàn
toàn" đã áp dụng cho phần Nghe (Đề 13/14/15) trước đây. Đây là quy trình cho **nội dung mới sẽ
đưa vào sau** (ngoài phạm vi sửa lỗi "dư Part" của task này) — ghi nhận lại đây để áp dụng khi
chủ dự án giao nội dung cụ thể từ `Suu tam` ở phiên làm việc tới.
