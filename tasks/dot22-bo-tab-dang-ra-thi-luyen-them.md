# Dot 22 — Bỏ khái niệm "Đang ra thi" / "Luyện thêm", gộp hết vào 1 danh sách

## Yêu cầu

> "loại bỏ khái niệm đang ra thi và luyện tập thêm, toàn bộ bài và chủ đề sẽ gom trong kĩ năng
> để ôn hết"

Trước đây ở màn chủ đề của Viết/Nói (và các Part khác có cấu hình `hot_topics.json` như r2/r3/
l2/l3), danh sách bị tách làm 2 tab: "🔥 Đang ra thi (N)" (chủ đề khớp với danh sách đang có trong
đề thi gần đây) và "Luyện thêm (N)" (phần còn lại), người học phải bấm chuyển tab mới thấy hết.

## Việc đã làm

- `src/data.ts`: bỏ hẳn bước đánh dấu `hot` cho từng `TopicGroup` trong `getTopicsRaw()` (vốn đọc
  `hot_topics.json` rồi so khớp tên chủ đề), xoá hàm `loadHotTopics()`, xoá trường `hot?: boolean`
  khỏi interface `TopicGroup`, xoá kiểu `HotTopics` khỏi `types.ts` (không còn ai dùng).
- `src/App.tsx`: bỏ state `topicTab`, bỏ khối `<div className="tabs">...🔥 Đang ra thi / Luyện
  thêm</div>`, màn chủ đề giờ luôn hiện thẳng toàn bộ `topics` (không lọc/chia nhóm).
- Xoá file dữ liệu không còn dùng `public/data/hot_topics.json` và bỏ luôn đoạn kiểm tra tương
  ứng trong `tools/check_data.py`.
- Không đổi gì ở "Luyện trộn ngẫu nhiên" (tỉ lệ đề thực tế/tự soạn) — đây là khái niệm khác (tỉ lệ
  nguồn đề khi trộn ngẫu nhiên nhiều câu), không phải tab "đang ra thi/luyện thêm" mà yêu cầu này
  nói tới.

## QC

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1608 id, không đổi dữ
  liệu).
- Test bằng Chrome headless (CDP): mở Viết → Phần 4 — không còn tab nào (`document.querySelectorAll
  ('.tabs').length === 0`), hiện thẳng toàn bộ 63 chủ đề (gồm cả đề thi thật 16 đề + Thư viện
  Club) trong 1 danh sách liền mạch, cuộn là thấy hết, không cần bấm chuyển qua lại.

## Trạng thái

QC — chờ chủ dự án xem cảm nhận thật trên điện thoại.
