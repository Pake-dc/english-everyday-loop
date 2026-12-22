# Đợt 45 — Bảng cách tính điểm + ghi chú Core không có bậc CEFR riêng

## Bối cảnh

Chủ dự án gửi ảnh chụp trang "CEFR Level" (`Ảnh màn hình 2026-12-22 lúc 14.03.03.png`) và tài liệu
tham khảo `../Tong_hop_cach_tinh_diem_APTIS.pdf` (bản tổng hợp từ 5 ảnh quy chế Aptis gốc), với 2 yêu cầu:

1. "trang gợi ý tính điểm hiển thị dạng bảng hoặc hình ảnh để người đọc nhìn và biết tính nha" — panel
   "Ẩn/Hiện cách tính điểm" hiện đang là 4 đoạn văn bản dày đặc, khó hình dung cách quy đổi.
2. "sau khi làm bài test thi thử, thì điểm ngữ pháp + từ vựng lại không hình thành xếp hạng cho kĩ năng
   đó, bạn xem lại giúp tôi để kiểm tra lever" — sau khi thi thử, 2 dòng điểm Ngữ pháp/Từ vựng (Core)
   không có huy hiệu bậc (A0..C) như 4 kỹ năng còn lại.

## Đã điều tra (Claude Code — BA/QC)

**Ý 2 — không phải lỗi, mà đúng theo quy chế Aptis thật.** Đối chiếu PDF chủ dự án gửi (mục 1):
> "Ngữ pháp & Từ vựng chỉ có điểm, không có bậc CEFR riêng."

Code hiện tại cố ý làm đúng như vậy:
- `src/scoring.ts`: hằng `CUT` (mốc điểm để lên bậc) **chỉ định nghĩa cho `l`/`r`/`w`/`s`**, không có
  `g`/`v` → hàm `lvl('g', ...)`/`lvl('v', ...)` trả về chuỗi rỗng theo thiết kế.
- `src/components/ResultView.tsx` dòng 115: `{k !== 'g' && k !== 'v' && !isQuickMock ? (<span className="lv">...) : null}`
  — chủ động **ẩn hẳn** huy hiệu bậc cho 2 dòng Ngữ pháp/Từ vựng, đúng ý PDF.

Đối chiếu kỹ hơn: 4 mảng `CUT.l/r/w/s` trong code (`[8,16,24,34,42]` / `[8,16,26,38,46]` / `[6,18,26,40,48]`
/ `[4,16,26,41,48]`) **khớp chính xác từng số** với bảng mốc điểm chính thức ở mục 2 của PDF — nghĩa là
app đã dùng đúng mốc điểm thật của Aptis, không phải số tự chế.

→ Kết luận: không có lỗi chấm điểm/xếp hạng nào cần sửa. Vấn đề thật là **giao diện chưa giải thích rõ
tại sao Core không có bậc**, khiến chủ dự án tưởng là thiếu/lỗi. Cần bổ sung ghi chú tường minh, không
phải thêm bậc giả cho Core (thêm bậc giả sẽ sai quy chế thật).

## Việc cần làm

### FIX-A — Thêm ghi chú rõ ràng ngay tại dòng điểm Core

File: `src/components/ResultView.tsx` (quanh dòng 89-117, khối `.map((k) => ...)` cho từng kỹ năng).

- Khi `k === 'g' || k === 'v'` **và** `v != null` (đã có điểm), hiện thêm 1 dòng ghi chú nhỏ dạng `.m`
  ngay dưới điểm số, ví dụ: *"Theo quy chế Aptis, Core không có bậc CEFR riêng — chỉ dùng để tham khảo
  thêm khi điểm 1 kỹ năng khác nằm sát mốc lên bậc."* (câu chữ có thể tinh chỉnh, giữ ý chính: (1) không
  phải lỗi thiếu, (2) Core vẫn có vai trò tham khảo — xem mục 3 PDF "Vùng xám").
- Không đổi `lvl()`, `CUT`, hay bất kỳ logic chấm điểm/xếp hạng nào — đây thuần là bổ sung chữ giải thích.

### FIX-B — Chuyển panel "cách tính điểm" sang dạng bảng

File: `src/App.tsx` dòng ~885-895 (khối `{showScoreInfo ? (...) : null}`).

Giữ nguyên nội dung/ý nghĩa hiện có (đừng đổi quy tắc tính điểm thật), chỉ đổi **cách trình bày**:

1. **Bảng mốc điểm theo kỹ năng** (dữ liệu lấy trực tiếp từ `CUT` trong `scoring.ts`, không hard-code số
   lặp lại để tránh lệch nếu `CUT` đổi sau này — import và render từ `CUT`/`LV`):

   | Kỹ năng | A1 | A2 | B1 | B2 | C |
   |---|---|---|---|---|---|
   | Nghe | 8 | 16 | 24 | 34 | 42 |
   | Đọc | 8 | 16 | 26 | 38 | 46 |
   | Viết | 6 | 18 | 26 | 40 | 48 |
   | Nói | 4 | 16 | 26 | 41 | 48 |

   Chú thích dưới bảng: "Số là mốc điểm tối thiểu (/50) để đạt bậc đó. Ví dụ Nghe 36/50 thuộc B2."
   (diễn giải lại ý mục 2 PDF, không chép nguyên văn).

2. Giữ 2 đoạn mô tả ngắn **"Bài đầy đủ"** và **"Bài rút gọn và bài nhanh"** như hiện tại (đã đủ súc
   tích), đặt bảng mốc điểm ngay sau để minh hoạ — không cần dựng lại toàn bộ bảng "bậc tổng" phức tạp
   ở mục 6-7 PDF (nhiều ví dụ, không cần thiết cho người dùng phổ thông, có thể làm rối hơn).
3. Thêm 1 dòng ngắn nói rõ ý Core không có bậc riêng (liên kết với FIX-A), ví dụ đặt cuối bảng: *"Riêng
   Core (Ngữ pháp + Từ vựng) không có bậc CEFR, chỉ ghi điểm — xem ghi chú ở mỗi kết quả thi thử."*

### Yêu cầu kỹ thuật

- Bảng cần đọc được tốt trên màn hình hẹp (iPhone 430px) — có thể cho `overflow-x:auto` quanh bảng thay
  vì ép co chữ quá nhỏ. Test cả 2 theme sáng/tối, cỡ chữ "Rất lớn".
- Không đổi `CUT`/`lvl()`/`rank()`/`total()`/bất kỳ hàm tính điểm nào — chỉ đổi hiển thị + thêm chữ ghi
  chú. `npm run test:regression` phải vẫn PASS nguyên vẹn (không có test nào động tới UI này nhưng cần
  đảm bảo không vô tình sửa logic khi refactor JSX).
- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` phải PASS.

## Không cần làm

- Không thêm bậc CEFR giả cho Core — sai quy chế thật, đã xác nhận qua PDF nguồn.
- Không cần dựng lại bảng "bậc tổng" (mục 6 PDF, 12 dòng ví dụ tổ hợp 4 kỹ năng) — quá chi tiết so với
  nhu cầu, để dành nếu sau này chủ dự án yêu cầu riêng.
