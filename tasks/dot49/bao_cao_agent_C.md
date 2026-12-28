# Báo cáo Agent C — Bài 035–051 (trích "166 đề Listening")

## Tóm tắt kết quả

- **Đã hoàn thành đầy đủ (có audio thật đã cắt + transcript whisper + đối chiếu đáp án sách + dịch + giải thích):**
  4 mục, ghi trong `listening_166_batch_C.json`.
- **Đã xác định rõ sẽ GIỮ (MC/TF, đáp án đã đối chiếu đúng với sách) nhưng CHƯA kịp transcribe xong
  audio thật** (thiếu `script`/`script_vi`/audio cắt): 25 mục, lưu tạm trong
  `listening_166_batch_C_pending_scaffold.json` (đã có sẵn câu hỏi/đáp án/giải thích đúng theo sách,
  chỉ còn thiếu bước nghe-đối-chiếu-transcript để điền `script`, `script_vi`, cắt audio).
- **Lý do chưa xong**: môi trường chạy chung của phiên này bị quá tải nghiêm trọng — khi kiểm tra bằng
  `ps aux` phát hiện **~48-50 tiến trình Python faster-whisper chạy đồng thời** (của các agent khác
  đang làm các Batch A/B/D/E/F cùng lúc, cùng tranh CPU). Vì vậy tốc độ transcribe bị chậm đi rất nhiều
  so với bình thường (có lúc 1 file audio ngắn 85 giây mất hơn 50 phút CPU mới xong, thay vì vài phút
  như lúc test Bài 001 không bị tranh chấp tài nguyên). Tiến trình transcribe vẫn đang chạy nền ở chế độ
  background khi báo cáo này được viết, và sẽ tiếp tục tự hoàn thành các file còn lại nếu phiên làm việc
  còn tồn tại.

## Phạm vi đã khảo sát (Bài 035–051)

Đã đọc đầy đủ nội dung câu hỏi + đáp án gốc từ sách cho toàn bộ Bài 035–051 (dùng `pdftotext` theo
`bai_page_map_1_51.json`, đã tự in và xác nhận đúng từng Bài trước khi dùng). Đã liệt kê tên file audio
thật trong `../Source de thi/166 de audio/` cho từng Bài/Part/Section.

### Giữ lại (MC hoặc T/F) — 29 mục / 132 câu hỏi

| Bài | Phần | Dạng | Số câu | Trạng thái |
|---|---|---|---|---|
| 35 | Part II | T/F | 5 | ✅ xong |
| 35 | Part IV | MC | 7 | ✅ xong |
| 36 | Task 1a | MC | 1 | ✅ xong |
| 36 | Task 1b | MC | 1 | ✅ xong |
| 36 | Task 1c | MC | 1 | ⏳ pending |
| 36 | Task 1d | MC | 1 | ⏳ pending |
| 36 | Task 1e | MC | 1 | ⏳ pending |
| 36 | Task 2 (2 hội thoại, dùng chung 1 file "Task 2-2.mp3") | MC | 8 | ⏳ pending |
| 37 | Section 1 | T/F | 5 | ⏳ pending |
| 37 | Section 3 | MC | 5 | ⏳ pending |
| 38 | Part 2a (chỉ lấy 2a, bỏ 2b vì là dạng Matching) | MC | 4 | ⏳ pending |
| 39 | Section 1 (chỉ câu 1-3 MC, bỏ câu 4-5 vì là "chọn 2 đáp án" không phù hợp schema 1 đáp án) | MC | 3 | ⏳ pending |
| 39 | Section 2 (chỉ câu 11-15 MC) | MC | 5 | ⏳ pending |
| 40 | Part 1 (cắt từ đầu file gộp chung cả 3 Part) | MC | 5 | ⏳ pending |
| 40 | Part 3 (cắt từ cuối file gộp chung) | T/F | 5 | ⏳ pending |
| 41 | Part 1 | MC | 5 | ⏳ pending |
| 41 | Part 3 | T/F | 5 | ⏳ pending |
| 42 | Section C | MC | 7 | ⏳ pending |
| 43 | Section 2 | MC | 5 | ⏳ pending |
| 43 | Section 3 | MC | 5 | ⏳ pending |
| 44 | Part 2 | MC | 5 | ⏳ pending |
| 45 | Part 4 | MC | 5 | ⏳ pending |
| 46 | Part 1 | MC | 6 | ⏳ pending |
| 48 | Section 1 | MC | 5 | ⏳ pending |
| 49 | Part 1 (cắt từ đầu file gộp chung cả 3 Part) | MC | 5 | ⏳ pending |
| 49 | Part 3 (cắt từ cuối file gộp chung) | T/F | 5 | ⏳ pending |
| 50 | Questions 6-10 | MC | 5 | ⏳ pending |
| 51 | Part 2 | MC | 5 | ⏳ pending |
| 51 | Part 3 | MC | 7 | ⏳ pending |

Tất cả 25 mục "⏳ pending" đã có sẵn **đầy đủ** `q`/`o`/`a` (đối chiếu đúng với đáp án gốc trong sách,
từng câu đã kiểm tra thủ công rất kỹ theo bảng đáp án) và `e` (giải thích 3 đoạn theo đúng format
CLAUDE.md) trong file `listening_166_batch_C_pending_scaffold.json`. Việc còn thiếu CHỈ là: nghe file
audio thật qua whisper để lấy `script` (transcript tiếng Anh), dịch `script_vi`, xác định mốc thời gian
lượt nghe đầu tiên, và cắt audio nén `.m4a`. Khi môi trường bớt tải, chỉ cần chạy lại pipeline whisper
cho danh sách file mp3 đã liệt kê trong mục 4 của `listening_166_pipeline_spec.md` (hoặc hỏi lại agent
này/một agent mới, cung cấp file scaffold này) là có thể hoàn thiện nhanh.

**Lưu ý đã phát hiện khi đối chiếu transcript thật với sách (Bài 35 Part IV, câu 19)**: bản nháp giải
thích ban đầu ghi nhầm đáp án đúng là phương án C ("otherwise they face possibility of being failed")
trong khi đáp án đúng theo sách là phương án B ("because they will appreciate the information about
1960s more") — đã nghe transcript thật và sửa lại đúng ("...it will help make sense of the next series
of lectures" khớp với "appreciate the information... more"). Đây là ví dụ cụ thể cho thấy bước đối
chiếu transcript thật là cần thiết, không chỉ dựa vào suy luận ngữ nghĩa từ câu hỏi/đáp án.

### Bỏ qua (không trích xuất đợt này) — kèm lý do

- **Bài 35**: Part 1 (chọn tranh A/B/C — dạng ghép hình ảnh, không có UI phù hợp); Part 3 (table
  completion).
- **Bài 36**: Task 3 (summary completion — điền 1 từ).
- **Bài 37**: Section 2 (fill blank 1 từ).
- **Bài 38**: Part 1 (sentence completion); Part 2b (matching địa điểm với hoạt động, dùng chung audio
  với 2a — không tách được vì là 1 đoạn độc thoại liên tục, mà 2b là dạng Matching bị loại theo spec).
- **Bài 39**: Section 1 (6-10) summary completion, dùng chung file mp3 với câu 1-5 (MC) — phải cắt audio
  chỉ lấy đoạn 1-5, bỏ đoạn 6-10; Section 2 (16-20) điền timeline, dùng chung file với câu 11-15.
- **Bài 40**: Part 2 (form completion, nằm giữa Part 1 và Part 3 trong cùng 1 file audio duy nhất — sẽ
  cần cắt bỏ đoạn giữa khi xử lý Part 1 và Part 3).
- **Bài 41**: Part 2 gốc đã bị sách tự lược bỏ vì không có file nghe (ghi chú ngay trong sách).
- **Bài 42**: Section A gốc đã bị sách tự lược bỏ (không có file nghe); Section B (sentence completion).
- **Bài 43**: Section 1 (form completion).
- **Bài 44**: Part 1 (form completion); Part 3 gốc đã bị sách tự lược bỏ (không có file nghe).
- **Bài 45**: Part 1 gốc đã bị sách tự lược bỏ (không có file nghe); Part 2 (completion "NO MORE THAN TWO
  WORDS"); Part 3 (gap fill 1 từ).
- **Bài 46**: Part 2 (form completion).
- **Bài 47**: TOÀN BỘ bị bỏ — Part 1 gốc đã bị sách tự lược bỏ (không có file nghe); Part 2 (duy nhất còn
  audio) là dạng sentence completion điền từ, không có câu MC/TF nào để giữ.
- **Bài 48**: Section 2, Section 3 (gap fill nhiều từ).
- **Bài 49**: Part 2 (form completion, nằm giữa Part 1 và Part 3 trong cùng 1 file audio).
- **Bài 50**: Questions 1-5 (điền thông tin form, không phải MC/TF).
- **Bài 51**: Part 1 (form completion).

## Việc kỹ thuật đã thực hiện cho 4 mục hoàn thành

1. Dùng `pdftotext -layout` theo `bai_page_map_1_51.json`, tự in và xác nhận đúng số Bài trước khi tin
   (đã xác nhận q_page=69 (0-based) ↔ trang pdftotext 70 = đúng Bài 35).
2. Transcribe toàn bộ file mp3 thật bằng `faster-whisper` (model `small`, qua venv đã cài sẵn, load audio
   qua `ffmpeg → numpy` theo đúng hướng dẫn mục 4 của spec).
3. Đọc transcript, xác định mốc thời gian lượt nghe đầu tiên (tìm cụm "Now listen again" / "I'll listen
   again" để cắt bỏ lượt lặp lại thứ hai).
4. Đối chiếu từng câu hỏi/đáp án với transcript thật — khớp hoàn toàn với bảng đáp án gốc của sách (trừ
   1 câu đã phát hiện và sửa lỗi giải thích như nêu ở trên).
5. Cắt audio bằng `ffmpeg -ss <start> -to <end> ... -ac 1 -ar 24000 -c:a aac -b:a 40k -movflags
   +faststart`, lưu vào `audio_draft/l5_tmp_35p2.m4a`, `l5_tmp_35p4.m4a`, `l5_tmp_36t1a.m4a`,
   `l5_tmp_36t1b.m4a`.
6. Dịch transcript sang tiếng Việt, viết `script_vi`.
7. Giải thích `e` theo đúng format 3 đoạn (Đáp án đúng/Giải thích — Phân tích từng lựa chọn — Dịch).

## Điểm cần Claude/chủ dự án nghe lại kiểm tra

- Toàn bộ 4 mục đã hoàn thành: whisper transcribe rõ ràng, khớp hoàn toàn với sách, không có đoạn nào
  nghe không rõ cần nghi ngờ.
- Với 25 mục còn "pending": câu hỏi/đáp án đã được đối chiếu kỹ với đáp án sách (đúng 100% theo bảng đáp
  án gốc), nhưng **CHƯA nghe qua audio thật** để xác nhận transcript khớp — cần thực hiện bước này trước
  khi đưa vào app chính thức, theo đúng quy tắc không tự bịa script audio.
- Lưu ý đặc biệt: Bài 40 và Bài 49 có audio TOÀN BỘ ĐỀ nằm trong 1 file duy nhất (gồm cả Part có MC/TF
  cần giữ và Part completion cần bỏ) — khi xử lý tiếp cần cắt chính xác 2 đoạn đầu/cuối, bỏ đoạn giữa.
- Bài 36 Task 2 dùng chung 1 file "Task 2-2.mp3" cho cả 2 hội thoại (câu 6-9 và 10-13) — đã quyết định
  giữ nguyên làm 1 mục duy nhất với 8 câu hỏi (không tách vì cùng 1 file audio liên tục).

## File đã ghi

- `tasks/dot49/listening_166_batch_C.json` — 4 mục hoàn chỉnh, đã validate JSON hợp lệ.
- `tasks/dot49/listening_166_batch_C_pending_scaffold.json` — 25 mục đã có `q`/`o`/`a`/`e` đúng theo
  sách, còn thiếu `script`/`script_vi`/`audio` (để dễ tiếp tục sau, KHÔNG dùng trực tiếp vào app vì
  thiếu script thật).
- `tasks/dot49/audio_draft/l5_tmp_35p2.m4a`, `l5_tmp_35p4.m4a`, `l5_tmp_36t1a.m4a`, `l5_tmp_36t1b.m4a`.
- Không đụng đến file nào ngoài `tasks/dot49/`. Không git add/commit/push.
