# Task 19 — Kéo thả thật ở Đọc Part 2, điều hướng mới cho bài luyện tập, gợi ý Nói dời sang Kết quả

**Trạng thái:** QC — chờ chủ dự án thử cảm nhận thật, đặc biệt thao tác kéo thả trên điện thoại.

## Yêu cầu

1. Đọc Part 2: chuyển từ "chạm để xếp" sang kéo thả thật, dễ sửa khi lỡ xếp sai.
2. Toàn bộ bài luyện tập trong phần Kỹ năng: đổi nút "Nộp bài" → 2 nút "Bài tập tiếp theo" +
   "Trang chủ" (thêm nút chọn phiên bản nếu chủ đề có ≥2 version); bỏ hẳn điều hướng sang "Kết quả".
3. Thi thử: bỏ nút "Gợi ý câu trả lời" ở bài Nói lúc đang làm, dồn hết vào màn "Kết quả" cuối bài.
4. Thêm nút "Xoá toàn bộ kết quả" ở tab Kết quả.

## Đã làm

### 1. Kéo thả Đọc Part 2
- Viết lại hẳn phần xếp câu bằng Pointer Events (không dùng HTML5 Drag API vì chạy kém trên
  cảm ứng điện thoại) — kéo 1 câu trong pool thả vào ô bất kỳ, hoặc kéo 2 ô đã xếp đổi chỗ cho
  nhau (dễ sửa khi lỡ xếp sai, đúng yêu cầu). Chạm nhẹ không kéo vẫn hoạt động như cũ (đặt vào ô
  trống kế tiếp / gỡ ra).
- Đổi `placed` từ mảng dồn-khi-xoá (`number[]`, splice) sang 5 ô cố định theo vị trí
  (`(number | undefined)[]`), để thả đúng ô bất kỳ và đổi chỗ 2 câu mà không xáo trộn câu khác.
- **Lưu ý kỹ thuật phát hiện khi test**: không dùng `setPointerCapture` — một số trình duyệt/
  thiết bị từ chối với pointer event không phải lúc nào cũng "active" (gặp ngay khi tự kiểm bằng
  Chrome headless qua CDP, dù vẫn hoạt động nếu dùng chuột thật); chuyển sang gắn listener
  `pointermove`/`pointerup` trên `window` khi bắt đầu kéo, tháo ra khi kết thúc — chắc chắn hơn
  và không phụ thuộc capture.

### 2. Điều hướng mới cho bài luyện tập Kỹ năng
- Thêm `nav` vào `RunState` (phần luyện đang mở: Part + tên chủ đề + phiên bản) để màn Kết quả
  biết đường "tiếp theo" là chủ đề nào.
- `App.tsx`: gom logic bắt đầu luyện 1 chủ đề thành `startTopicSession()` dùng chung cho mọi
  điểm bấm (danh sách chủ đề, màn chọn phiên bản, và giờ cả nút "Bài tập tiếp theo").
- `ResultView.tsx`: khi là bài luyện tập (không phải Thi thử), thay nút "Xem tất cả kết quả"
  bằng: hàng nút "Phiên bản 1/2/.../N" (nếu chủ đề có nhiều phiên bản), "Bài tập tiếp theo"
  (nếu còn chủ đề kế tiếp trong danh sách), và "Trang chủ" (luôn có). Thi thử giữ nguyên "Xem
  tất cả kết quả" như cũ, không đổi gì.
- Phạm vi: áp dụng cho mọi đường vào luyện tập theo chủ đề (Đọc/Nghe/Từ vựng/Viết/Nói theo
  club...). Luyện trộn ngẫu nhiên (bấm "Luyện trộn ngẫu nhiên") không có "chủ đề kế tiếp" nên chỉ
  hiện nút "Trang chủ", không có "Bài tập tiếp theo" hay nút phiên bản.

### 3. Gợi ý câu trả lời Nói dời sang Kết quả (chỉ với Thi thử)
- `QuestionBody.tsx`: nút "💡 Gợi ý câu trả lời" trong đề Nói thật (s1-s4) giờ chỉ hiện khi
  **không phải Thi thử** (bài luyện tập theo chủ đề/đề riêng lẻ vẫn hiện ngay như cũ).
- `ResultView.tsx`: thêm mục "Gợi ý câu trả lời — Nói" ở cuối màn Kết quả, chỉ hiện khi
  `run.mock` — liệt kê từng câu Nói đã làm trong bài thi kèm nút gợi ý (dùng lại đúng component
  `SpeakingHints` đã có, không viết trùng logic).

### 4. Nút "Xoá toàn bộ kết quả"
- Thêm vào cuối tab Kết quả, chỉ hiện khi có ít nhất 1 lượt đã lưu; có hộp xác nhận (dùng
  `ConfirmDialog` sẵn có, kiểu nguy hiểm) trước khi xoá hẳn `state.hist`.

## Kiểm tra

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1608 id, không đổi dữ
  liệu).
- Test bằng Chrome headless (CDP), giả lập khung hình điện thoại (430×1400) để toạ độ chuột khớp
  đúng vị trí thật trên màn hình di động (quan trọng: ở khung hình mặc định của Chrome headless
  — nhỏ hơn nhiều — toạ độ phần tử nằm ngoài vùng xem được, lúc đầu khiến test kéo thả tưởng
  nhầm là lỗi code, hoá ra chỉ là chưa đặt đúng kích thước khung hình khi test):
  - Kéo 1 câu từ pool thả đúng vào ô 1 → đặt đúng.
  - Kéo tiếp câu khác thả vào ô 2 → đặt đúng.
  - Kéo ô 1 thả lên ô 2 → 2 câu đổi chỗ cho nhau đúng như kỳ vọng.
  - Kéo 1 ô đã xếp thả xuống khu vực pool → gỡ về pool đúng.
  - Chạm nhẹ (không kéo) vẫn đặt/gỡ như hành vi cũ.
  - Luyện 1 chủ đề Ngữ pháp, nộp bài → màn Kết quả hiện đúng "Bài tập tiếp theo" + "Trang chủ",
    không còn "Xem tất cả kết quả"; bấm "Bài tập tiếp theo" → vào đúng chủ đề kế tiếp trong danh
    sách ("Thì hiện tại tiếp diễn" sau "Thì hiện tại đơn").
  - Luyện chủ đề Đọc P2 có 2 phiên bản, nộp bài → màn Kết quả hiện cả nút "Phiên bản 1"/"Phiên
    bản 2"; bấm "Phiên bản 2" → vào đúng bản V2 của đúng chủ đề đó.
  - Thi thử "Nhanh": ở phần Nói lúc đang làm không còn nút gợi ý; sau khi nộp bài, màn Kết quả
    có mục "Gợi ý câu trả lời — Nói" liệt kê đúng câu hỏi đã làm, bấm gợi ý hiện đúng nội dung.
  - Seed sẵn 1 lượt thi thử giả vào `localStorage`, bấm "Xoá toàn bộ kết quả" → xác nhận → tab
    Kết quả rỗng, `localStorage` xác nhận `hist: []`.
