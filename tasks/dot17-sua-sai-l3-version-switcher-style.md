# Task 17 — Sửa sai Nghe P3, redesign version switcher, phân biệt style luyện tập/thi thử

**Trạng thái:** QC — chờ chủ dự án thử cảm nhận thật.

## Bối cảnh

Task 16 (6 yêu cầu lớn) có 1 sai lầm nội dung cần sửa, và 2 phản hồi UX sau khi chủ dự án
xem thử:

1. **Sai nội dung Nghe Part 3**: task 16 hiểu nhầm yêu cầu "2 kiểu giọng nam/nữ" thành cần
   soạn thêm cặp hội thoại cùng giới (nam-nam/nữ-nữ: `l3_0015`-`l3_0018`), kèm hạ tầng
   `VOICE_MAN2`/`VOICE_WOMAN2`, `labels`/`voicePair` trong types. Chủ dự án sửa: đề Aptis thật
   chỉ có 2 kiểu — **ai nói trước** (nam nói trước / nữ nói trước), không có cặp cùng giới.
2. **Layout bộ chọn phiên bản bị kỳ**: màn hình danh sách chủ đề lúc trước hiển thị hàng nút
   "V1 V2 ... Vn" ngay trong 1 `<div class="card">` không icon, xen giữa các thẻ chủ đề bình
   thường có icon — nhìn lạc quẻ (chủ dự án gửi ảnh chụp minh hoạ).
3. **Không phân biệt được bài luyện tập Kỹ năng với bài Thi thử** khi nhìn vào màn làm bài.

## Đã làm

### 1. Sửa sai Nghe Part 3 (revert đầy đủ)
- Xoá `l3_0015`-`l3_0018` khỏi `listening_p3.json` + 4 file `.m4a` tương ứng.
- Revert `types.ts` (`ListeningP3Item.d` về lại `Array<['M'|'W', string]>` cố định, bỏ
  `labels`/`voicePair`), `audio.ts` (`getLines` l3 về lại logic cứng `M`→0/`W`→1), `QuestionBody.tsx`
  (label cố định `['Man','Woman','Both']`), `gen_audio.py` (bỏ `VOICE_MAN2`/`VOICE_WOMAN2`,
  về lại 1 dòng gán giọng theo `M`/`W`).
- Kiểm tra lại 14 bài l3 gốc: đã có sẵn **9 bài nam nói trước + 5 bài nữ nói trước** — đủ cả
  2 kiểu theo đúng yêu cầu, không cần soạn thêm nội dung nào.
- Regenerate audio l3 bằng code đã revert để xác nhận đầu ra nhất quán.

### 2. Redesign bộ chọn phiên bản (2 bước thay vì nút nhúng)
- Màn danh sách chủ đề: 1 chủ đề có N>1 phiên bản giờ hiển thị như **thẻ bình thường** (icon +
  tên + dòng phụ "N phiên bản"), bấm vào mới mở màn riêng "Chọn phiên bản" với từng
  "Phiên bản 1", "Phiên bản 2"... dạng thẻ bấm được, có dấu ✓ nếu đã hoàn thành.
- Thêm state `verChoice` trong `App.tsx`, nhánh render đặt ở đầu `renderHome()` (phải đặt
  trước nhánh `if (part)` vì `part` vẫn giữ nguyên khi mở `verChoice`, nếu đặt sau sẽ không
  bao giờ hiện ra được — đã bắt lỗi thứ tự này trước khi xác nhận xong).

### 3. Phân biệt style luyện tập / thi thử
- Thêm biến `--practice` (xanh ngọc, khác `--brand` xanh dương của thi thử) vào `styles.css`.
- `Runner.tsx`: header `.top` nhận thêm class `practice`/`mock` theo `run.mock`, kèm badge chữ
  "LUYỆN TẬP" / "THI THỬ" cạnh tên kỹ năng.
- Xác nhận bằng Chrome headless: luyện tập hiện nền xanh ngọc + "Luyện tập", thi thử hiện nền
  xanh dương (mặc định) + "Thi thử" — khác biệt rõ.

## Kiểm tra

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS
  (1608 id, `l3=14` — về đúng số gốc trước khi task 16 làm sai).
- Test chức năng bằng Chrome headless (CDP):
  - Bộ chọn phiên bản: thẻ "A Famous Actor and His Charity" hiện bình thường → bấm vào mở
    đúng màn "2 phiên bản — chọn 1 để luyện" → bấm "Phiên bản 1" chạy đúng bài V1.
  - Style: luyện tập = `"top practice"` + text "Luyện tập"; thi thử (đề Nhanh) = `"top mock"` +
    text "Thi thử".
  - Lịch sử "Kết quả": seed sẵn 1 mục luyện tập giả + 2 mục thi thử giả vào `localStorage`,
    tải lại trang → tab Kết quả chỉ hiện đúng 2 mục thi thử, mục luyện tập bị lọc bỏ (migration
    trong `storage.ts` dọn dữ liệu cũ đã lỡ lưu trước khi có task 15/16).

## Lưu ý cho chủ dự án

- Mục "Kết quả" bị lưu nhầm bài luyện tập trước đây (từ trước task 15/16) đã được dọn tự động
  khi mở app lần đầu sau bản cập nhật này — không cần xoá dữ liệu thủ công.
- Bộ chọn phiên bản áp dụng cho mọi nơi có "N phiên bản" (Đọc P2/P4, Nghe P4, và các chủ đề s5
  trùng tên) — form thống nhất, không phân biệt theo số lượng version (2, 3, 4, 5... đều cùng 1
  kiểu màn hình).
