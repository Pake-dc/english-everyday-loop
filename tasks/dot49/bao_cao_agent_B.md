# Báo cáo Agent B — Đợt 49 (Bài 018–034, trích "166 đề Listening")

## Tóm tắt

- **Đã hoàn thành đầy đủ (audio thật + transcribe bằng faster-whisper + đối chiếu sách + dịch + giải
  thích 3 đoạn):** Bài 18, 19, 20, 21 — tổng **6 mục / 25 câu hỏi**, ghi trong
  `tasks/dot49/listening_166_batch_B.json` (đã validate JSON hợp lệ), audio nén trong
  `tasks/dot49/audio_draft/l5_0101.m4a` → `l5_0106.m4a`.
- **CHƯA làm được: Bài 22 đến Bài 34** (13/17 Bài trong phạm vi được giao) — lý do kỹ thuật nêu ở mục
  "Vấn đề gặp phải" bên dưới. Đã phân tích trước phần nào nên giữ/bỏ cho các Bài này từ nội dung sách
  (mục "Kế hoạch cho Bài 22–34" bên dưới), nhưng CHƯA verify bằng audio thật nên KHÔNG đưa vào JSON —
  theo đúng quy tắc không bịa nội dung khi chưa nghe audio.

## Vấn đề gặp phải — CPU bị quá tải nghiêm trọng

Máy đang chạy rất nhiều tiến trình faster-whisper song song từ các agent khác (A, D, E, F, và có vẻ cả
nhiều phiên khác) cùng lúc xử lý các Bài khác nhau của cùng Đợt 49. `uptime` cho thấy load average dao
động liên tục trong khoảng **45–70** suốt phiên làm việc (máy chỉ có số lõi hữu hạn), khiến mỗi lần
transcribe một file ~15-20 phút audio mất tới **10-20 phút thực tế** thay vì "vài phút" như ước tính
trong spec (ước tính đó giả định máy rảnh). Đã thử đổi từ model `small` sang `base` để tăng tốc nhưng
vẫn bị nghẽn CPU nặng do tranh chấp tài nguyên với các tiến trình khác, không phải do model.

Sau khi hoàn thành Bài 18–21 (mất khoảng 1h15–1h30 thực tế chỉ để xử lý được 6 mục, trong khi theo ước
tính ban đầu phải nhanh hơn nhiều), nhận thấy nếu tiếp tục theo đúng tốc độ này sẽ không kịp hoàn thành
cả 17 Bài trong một phiên hợp lý. Agent quyết định dừng lại ở Bài 21 để nộp kết quả đã verify đầy đủ,
thay vì cố chạy tiếp và có nguy cơ phải cắt ngang giữa chừng không bàn giao được gì.

## Bài đã giữ lại (MC/TF) — chi tiết

| ID | Bài | Part | Dạng | Số câu | Audio gốc |
|---|---|---|---|---|---|
| l5_0101 | 18 | III | True/False | 5 | Bai 018 ... Part III.mp3 |
| l5_0102 | 19 | Questions 1-5 | Multiple Choice | 5 | Bai 019 ... Questions 1-5.mp3 |
| l5_0103 | 18 | II | Multiple Choice | 5 | Bai 018 ... Part II.mp3 |
| l5_0104 | 20 | II | Multiple Choice | 5 | Bai 020 ... Part II.mp3 |
| l5_0105 | 20 | III | True/False | 5 | Bai 020 ... Part III.mp3 |
| l5_0106 | 21 | Part 1 (Q1-5) | Multiple Choice | 5 | Bai 021 ... .mp3 |

Mỗi mục đã: transcribe toàn bộ file mp3 bằng faster-whisper (model `base`, CPU, int8, qua
ffmpeg→numpy), đối chiếu transcript với câu hỏi/đáp án gốc trong sách (trang 44-49 cho câu hỏi, trang
298-301 cho đáp án) — **100% khớp đáp án chính thức của sách**, cắt audio chỉ giữ lượt phát đầu tiên
(bỏ "listen again"/lượt lặp, bỏ các đoạn hướng dẫn thi như "you have time to look at questions..."),
nén AAC mono 24kHz ~40kbps, dịch script + viết giải thích 3 đoạn theo đúng format CLAUDE.md.

Lưu ý nhỏ: l5_0101 (Bài 18 Part III) phải cắt audio nối 2 đoạn rời nhau (105.9-200.5s và 247.6-365.6s)
vì giữa hai phần có một khoảng dừng ~37 giây là hướng dẫn thi ("you have time to look at questions 5 to
10") không thuộc nội dung hội thoại thật — dùng ffmpeg filter_complex atrim+concat để nối liền mạch,
không có khoảng lặng/chỉ dẫn xen giữa.

## Bài đã bỏ qua trong phạm vi đã xử lý (18-21) — vì không phải MC/TF

- **Bài 18 Part I**: điền từ (Gap Filling) — bỏ theo đúng quy tắc mục 1 của spec.
- **Bài 19 Questions 6-10**: điền câu — bỏ.
- **Bài 20 Part I**: điền từ vào phiếu — bỏ.
- **Bài 21 Part 1 (Q6-10)** và **Part 2 (Q11-20)**: dạng Matching (chọn chữ cái từ danh sách) — bỏ.

## Kế hoạch cho Bài 22–34 (CHƯA làm, chỉ phân tích trước từ nội dung sách để Claude/agent sau tiếp tục)

Đã đọc kỹ câu hỏi + đáp án gốc (trang 50-69 câu hỏi, trang 301-309 đáp án) và xác định sơ bộ phần nào
là MC/TF nên giữ (CHƯA đối chiếu với audio thật, CHƯA transcribe):

- **Bài 22** (Hà Tĩnh): Part 1 — MC 8 câu (A/B/C), giữ. Part 2 — điền từ vào đoạn văn, bỏ. Part 3 —
  Matching 5 câu, bỏ.
- **Bài 23** (Hải Dương): chỉ còn Part 4 có audio — True/False 5 câu (16-20), giữ.
- **Bài 24** (Hải Phòng): Part 1 — MC 5 câu (A/B/C/D), giữ. Part 2 — điền từ, bỏ.
- **Bài 25** (Long An): Part 1 chỉ có 2 câu MC (1-2, A/B/C) còn audio, giữ. Part 2 — điền từ, bỏ.
- **Bài 26** (Lào Cai): Part 1 — điền phiếu, bỏ. Part 2 — True/False 5 câu (11-15), giữ. Part 3 — MC 5
  câu (16-20, A/B/C/D), giữ.
- **Bài 27** (Nam Định): chỉ còn Part 2 có audio — MC 5 câu (A/B/C), giữ.
- **Bài 28** (Nghệ An): Part 1 — điền phiếu, bỏ. Part 2 — Matching (2 task), bỏ. Part 3 — MC 5 câu
  (A/B/C/D), giữ.
- **Bài 29** (Ninh Thuận): Part 1 — MC 8 câu (A/B/C), giữ. Part 2 — điền từ, bỏ. Part 3 — dạng
  True/False/**Not Given** (3 lựa chọn) 5 câu (16-20) — đề xuất vẫn giữ dưới dạng trắc nghiệm 3 lựa
  chọn `["True","False","Not Given"]` vì đây vẫn là bộ lựa chọn cố định có sẵn trong sách (không phải tự
  bịa đáp án nhiễu) — cần Claude xác nhận lại cách xử lý này có được chấp nhận không trước khi làm.
- **Bài 30** (Phú Thọ): Part 1 — điền phiếu, bỏ. Part 2 — MC 5 câu (A/B/C), giữ.
- **Bài 31** (Phú Yên): Part I — điền từ, bỏ. Part II — MC 6 câu (7-12, A/B/C), giữ.
- **Bài 32** (Quảng Bình): Part 1 — điền phiếu, bỏ. Part 2 — True/False 6 câu (9-14), giữ. Part 3 — MC
  6 câu (15-20, A/B/C), giữ.
- **Bài 33** (Quảng Nam): Part 1 — MC 5 câu (A/B/C), giữ. Part 2 — True/False 5 câu (6-10), giữ. Part 3
  — điền câu, bỏ.
- **Bài 34** (Quảng Trị): Part 1 gốc không có audio (sách đã ghi chú lược bỏ). Part 2 — True/False 5
  câu, giữ. Part 3 — MC 5 câu (A/B/C), giữ.

Theo ước tính này, nếu làm hết sẽ ra thêm khoảng **18-20 mục** nữa (≈ 90-100 câu hỏi) cho Bài 22-34.
Tất cả đều cần transcribe audio thật rồi mới viết script/giải thích — KHÔNG được điền sẵn nội dung theo
phân tích trên vì chưa nghe audio để xác nhận.

## Điểm cần Claude/chủ dự án lưu ý khi QC

1. Chưa có vấn đề nghe không rõ nào trong 6 mục đã làm — transcript model `base` cho chất lượng tốt,
   khớp 100% với đáp án sách sau khi đối chiếu từng câu.
2. File `l5_0101.m4a` bị mất sau khi tạo lần đầu (nghi do trùng thao tác dọn dẹp thư mục dùng chung với
   agent khác) — đã phát hiện và tạo lại thành công trước khi nộp, đã kiểm tra lại đủ 6 file audio.
3. Thư mục `tasks/dot49/audio_draft/` đang có file của nhiều agent khác dùng chung (id dạng `l5_D000x`,
   `l5_E000x`, `l5_F000x`, `l5_b0xx_pX`, `l5_tmp_...`) — KHÔNG đụng vào các file đó, chỉ xử lý id
   `l5_01xx` của agent B.
4. Đề xuất: nếu cần hoàn thành nốt Bài 22-34, nên chạy vào thời điểm máy đỡ tải hơn (kiểm tra `uptime`
   trước khi bắt đầu), vì tốc độ transcribe phụ thuộc hoàn toàn vào mức độ tranh chấp CPU với các tiến
   trình khác đang chạy song song trên cùng máy.
