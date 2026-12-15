# Dot 23 — Nút "Bài tập tiếp theo" thay "Nộp bài", header dính khi cuộn, đồng bộ mũi tên select

## Yêu cầu

> "không dùng button 'nộp bài' nữa, dùng button 'bài tập tiếp theo'. khi chạy, thì header cố
> gắng giữ nguyên, không thay đổi để nắm rõ đang làm bài tập nào nhé. ở giao diện dành cho ipad,
> tôi vẫn thấy ký hiệu >, cố gắng đồng bộ toàn bộ các giao diện. kiểm tra lại toàn bộ các UI đã
> đồng bộ chưa luôn nhé"

## Việc đã làm

**1. Nút cuối bài luyện tập** (`src/components/Runner.tsx`): câu cuối cùng của 1 bài luyện tập
(ví dụ Đọc Part 1 "Hoàn thành câu" chỉ có 1 "Mục" gồm 5 ô điền) trước đây luôn hiện "Nộp bài" bất
kể luyện tập hay thi thử. Giờ chỉ "Thi thử" (`run.mock`) mới hiện "Nộp bài" (đúng ngữ nghĩa —
nộp bài thi); luyện tập hiện "Bài tập tiếp theo" (khớp đúng với nút đã có sẵn ở màn Kết quả từ
dot19, giờ nhất quán xuyên suốt cả lúc đang làm lẫn lúc đã xong).

**2. Lỗi header không dính khi cuộn (phát hiện bằng test, không phải đoán)** — kiểm tra bằng
Chrome headless (CDP) phát hiện `position: sticky` của thanh tiêu đề (`.top`) hoàn toàn không
hoạt động: cuộn trang thì header trôi mất theo nội dung thay vì dính ở trên. Nguyên nhân: CSS
`html, body { overflow-x: hidden; ... }` — theo đúng chuẩn CSS, khi `overflow-x` khác `visible`
mà `overflow-y` không khai báo, trình duyệt **tự ép `overflow-y` thành `auto`**. Áp quy tắc này
lên cả `<html>` lẫn `<body>` khiến cả 2 cùng biến thành vùng cuộn độc lập — nhưng cuộn thật của
trang chỉ diễn ra ở `<html>`, nên `.top` (dò tìm "tổ tiên có thể cuộn gần nhất" thì gặp `<body>`
trước) bám nhầm vào `<body>` — vùng không bao giờ thực sự cuộn — nên không dính được. Sửa: chỉ
đặt `overflow-x: hidden` trên `<html>`, bỏ khỏi `<body>` — `<body>` không còn là vùng cuộn độc
lập giả, `.top` dò đúng `<html>` và dính lại bình thường.

**3. Mũi tên dropdown không đồng bộ giữa thiết bị** — các ô `<select>` (vd Đọc Part 1 điền từ)
trước đây dùng mũi tên mặc định của hệ điều hành/trình duyệt, nên iPad vẽ khác iPhone (nhìn như
ký hiệu "›"). Đã thêm `appearance: none` + vẽ lại 1 mũi tên SVG xuống dùng chung 1 kiểu cho mọi
thiết bị (có bản riêng cho dark mode, đổi màu theo `--mute`).

**4. Soát lại đồng bộ UI toàn site**: không còn ký hiệu "›" nào trong mã nguồn (đã xác nhận ở
dot22); các control HTML gốc còn lại (`input[type=range]`, `input[type=checkbox]`) đều dùng
`accent-color` nên đã tự đồng bộ theo `--brand` sẵn, không cần sửa thêm.

## QC

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1608 id, không đổi dữ
  liệu).
- Test bằng Chrome headless (CDP): dựng chuỗi test đo trực tiếp `getBoundingClientRect()` của
  `.top` trước/sau khi cuộn — xác nhận lỗi tồn tại thật (top đi từ 52 xuống -272 khi cuộn 324px,
  đáng lẽ phải dừng ở 0) trước khi sửa, và xác nhận hết lỗi sau khi sửa (top = 0 sau khi cuộn).
  Chụp ảnh ở khổ máy rộng kiểu iPad (820px, kích hoạt `max-width: 680px` của `#app`) xác nhận
  header dính đúng, mũi tên select đồng bộ 1 kiểu. Trả lời đủ 5 câu rồi bấm "Kiểm tra đáp án" →
  xác nhận nút cuối cùng hiện đúng "Bài tập tiếp theo" (không còn "Nộp bài") ở chế độ luyện tập.

## Trạng thái

QC — chờ chủ dự án xem cảm nhận thật trên điện thoại/iPad, đặc biệt việc header dính lại khi
cuộn (đây là sửa lỗi ảnh hưởng toàn site, không chỉ 1 màn hình).
