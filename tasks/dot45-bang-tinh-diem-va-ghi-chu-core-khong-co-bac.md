# Đợt 45 — Bảng cách tính điểm + ghi chú Core không có bậc CEFR riêng

Trạng thái: **Codex hoàn thành FIX-A và FIX-B, kiểm tra PASS, chờ QC/deploy.**

## Bối cảnh

Chủ dự án gửi ảnh chụp trang "CEFR Level" (`Ảnh màn hình 2026-12-22 lúc 14.03.03.png`) và tài liệu
tham khảo `../Tong_hop_cach_tinh_diem_APTIS.pdf` (bản tổng hợp từ 5 ảnh quy chế Aptis gốc), với 2 yêu cầu:

1. "trang gợi ý tính điểm hiển thị dạng bảng hoặc hình ảnh để người đọc nhìn và biết tính nha" — panel
   "Ẩn/Hiện cách tính điểm" hiện đang là 4 đoạn văn bản dày đặc, khó hình dung cách quy đổi.
2. "sau khi làm bài test thi thử, thì điểm ngữ pháp + từ vựng lại không hình thành xếp hạng cho kĩ năng
   đó, bạn xem lại giúp tôi để kiểm tra lever" — sau khi thi thử, 2 dòng điểm Ngữ pháp/Từ vựng (Core)
   không có huy hiệu bậc (A0..C) như 4 kỹ năng còn lại.

**Cập nhật 2026-12-22 (ảnh thật màn kết quả "Rút gọn"):** chủ dự án gửi thêm ảnh chụp màn kết quả thật
(`Downloads/1797923814541_..._7d488749e51469130098205b589cc9e8.jpg`), xác nhận cụ thể hơn ý 2 — **điểm số
Ngữ pháp/Từ vựng vẫn hiện đủ** (ví dụ "Ngữ pháp · Đúng 5/25 · 10/50"), **không hề thiếu**. Thứ thiếu chỉ
là ô nhãn bậc màu vàng (kiểu "A2", "B1") đặt bên phải mỗi dòng — Đọc/Nghe/Viết đều có ô này, còn 2 dòng
Ngữ pháp/Từ vựng thì chỗ đó bị **bỏ trống trơn** (không có gì thay thế), nhìn vào rất dễ tưởng lầm là
thiếu dữ liệu dù điểm vẫn nằm ngay cạnh. Chủ dự án yêu cầu thêm: "nếu hiển thị thì cần làm rõ cách gộp
để tính xếp hạng rõ hơn" — tức là ở đúng chỗ trống đó, nên có 1 nhãn khác (không phải A0-C) giải thích
ngắn gọn vai trò của Core trong cách tính xếp hạng chung, thay vì để trống.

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

### FIX-A — Thay ô trống bằng nhãn "Core" ngay tại dòng điểm Ngữ pháp/Từ vựng

File: `src/components/ResultView.tsx` dòng 115-117:
```
{k !== 'g' && k !== 'v' && !isQuickMock ? (
  <span className="lv">{v == null ? 'Chờ' : lvl(k, v)}</span>
) : null}
```

Hiện khối này chỉ render huy hiệu cho `r/l/w/s`, còn `g`/`v` thì render `null` → để trống hẳn, đúng
chỗ chủ dự án chỉ ra trong ảnh. Đổi thành: khi `k === 'g' || k === 'v'` và `v != null` (đã có điểm),
vẫn render 1 span cùng class `.lv` (để thẳng hàng với các dòng khác) nhưng với **nhãn khác**, ví dụ
`"Core"` hoặc `"Không xếp bậc"` — cần có màu/kiểu riêng (không dùng màu vàng như A0-C để tránh hiểu lầm
đây cũng là 1 bậc CEFR, ví dụ xám trung tính) — đặt tên lớp CSS mới `lv muted` hay tương tự.
- Bấm/chạm vào nhãn này (hoặc đặt cạnh 1 icon "i" nhỏ) mở ra đúng câu giải thích ngắn: *"Core không có
  bậc CEFR riêng theo quy chế Aptis — điểm này được dùng để xét thêm khi 1 kỹ năng khác nằm sát ngưỡng
  lên bậc."* Có thể dùng cơ chế đang có sẵn (ví dụ thẻ `title`, hoặc mở rộng xuống dòng `.m` có sẵn ngay
  dưới điểm số, tuỳ cách nào khớp UI hiện tại hơn — ưu tiên để dòng chữ luôn hiện sẵn, không ẩn trong
  tooltip khó bấm trên mobile).
- Không đổi `lvl()`, `CUT`, hay bất kỳ logic chấm điểm/xếp hạng nào — đây thuần là bổ sung UI + chữ giải
  thích tại đúng vị trí đang trống.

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

## Bàn giao Codex — 2026-12-22

- FIX-A: `ResultView.tsx` hiển thị huy hiệu Core màu trung tính ở hàng Ngữ pháp và Từ vựng khi đã có điểm,
  kể cả điểm 0. Ghi chú luôn hiện dưới hàng Core cuối cùng, giải thích Core theo tài liệu quy chế và
  app hiện chưa mô phỏng xét sát ngưỡng. Huy hiệu bậc của Đọc/Nghe/Viết/Nói, số câu đúng, điểm /50,
  tổng điểm và trạng thái chờ điểm được kiểm tra.
- FIX-B: panel CEFR Level hiển thị bảng HTML 4 kỹ năng × 5 bậc từ `CUT` và `LV.slice(1)`, kèm ví dụ
  Nghe 36/50 thuộc B2, dưới mốc A1 là A0. Đối chiếu đủ 20 giá trị với PDF được cung cấp. Hai phần
  giải thích bài đầy đủ, rút gọn/bài nhanh được giữ nội dung và trình bày trong thẻ sáng/tối.
- Chrome headless 430×932: bảng đủ 20 số đúng, chế độ sáng/tối ở cỡ chữ 16px và Rất lớn (20px) đều
  PASS; cỡ chữ bảng tương ứng 14,4px và 18px, toàn bộ cột thấy được trên 430px. Với 320px, bảng
  cuộn ngang đến cột C, trang không tràn ngang. Kiểm tra mở/ẩn panel và lịch sử Rút gọn, Đầy đủ,
  Nhanh, điểm Core 0, một phần Core, chưa có Core, kỹ năng chờ nhập điểm đều PASS.
- Kiểm thử nộp bài trực tiếp từ phiên Rút gọn giả lập bằng dữ liệu đề hiện có: Ngữ pháp 50/50 và
  Từ vựng 0/50 hiện nhãn Core, điểm ba kỹ năng 136/150 và lịch sử lưu đúng. Test này dùng hồ sơ
  trình duyệt phụ để kiểm tra.
- `npx tsc -b`, `npm run build`, `npm run check:data` (8.034 ID), `npm run test:regression`
  (5/5) và `git diff --check` PASS. `src/scoring.ts` giữ nguyên. Chưa push/deploy.
