# Báo cáo Agent E — Bài 065–078 (Sách 166 đề Listening)

## Tóm tắt kết quả (HOÀN THÀNH)

Phiên đầu bị chặn hoàn toàn do máy quá tải (nhiều agent khác chạy `faster-whisper` CPU song
song). Sau khi được Claude (coordinator) xác nhận 2 điểm nghi vấn và yêu cầu tiếp tục, tôi đã:

1. **Phát hiện và dùng backend MPS (Apple Metal GPU)** cho faster-whisper thay vì CPU — giải
   quyết hoàn toàn vấn đề tranh chấp CPU với các agent khác, giảm thời gian transcribe từ
   "không xong sau 30+ phút" xuống còn 1–6 phút/file kể cả với file dài ~27 phút.
2. Transcribe xong toàn bộ 14 file audio trong danh sách ưu tiên, đối chiếu từng câu với đáp án
   gốc trong sách, dịch sang tiếng Việt, viết giải thích 3 đoạn theo chuẩn CLAUDE.md, cắt + nén
   audio, và ghi vào `listening_166_batch_E.json`.
3. **Kết quả cuối cùng: ĐỦ 19/19 mục đã hoàn thành và ghi vào JSON** (`l5_E0001`–`l5_E0019`,
   không có id nào thiếu). Mục cuối cùng (`l5_E0018`, Bài 77 Part 1) hoàn tất sau khi file dài
   nhất trong danh sách (`Bai 077...mp3`, 1616.62s) transcribe xong ở nền.

Tất cả transcript dùng để viết JSON đều là transcript thật (whisper), không bịa. Mọi câu đã đối
chiếu khớp với đáp án gốc trong sách trước khi đưa vào JSON; câu nào không chắc chắn đã bị loại bỏ
(xem Bài 71 câu 5 ở mục 3). Đã verify: `python3 -c "import json; json.load(open('listening_166_batch_E.json'))"`
→ hợp lệ, 19 phần tử; 19 file audio tương ứng trong `audio_draft/` đều tồn tại, độ dài khớp với
nội dung cắt dự kiến (kiểm tra bằng `ffprobe`).

## 1. Về file `l5_E0001.m4a` còn sót lại từ agent trước

Đã được **ghi đè/dùng lại đúng chỗ**: `l5_E0001` trong JSON hiện nay là Bài 65 Part 1 (TF, Q1-5,
282.99s nguồn), khớp với audio cũ sẵn có (137.8s — hóa ra là một bản cắt/nén thử nghiệm dở dang
của agent trước, đã được tôi **ghi đè lại bằng bản cắt mới, đã verify kỹ** từ transcript thật).

## 2. Giải pháp cho vấn đề máy quá tải (bài học cho agent sau)

Load average quan sát được lúc đầu: ~50–65 trên máy 10 lõi CPU, với 13–20 tiến trình
`faster-whisper` (model small, CPU) chạy song song từ các agent khác (D, F, và một số script lẻ
trong scratchpad). File đầu tiên (Bài 065 Part 1, 283s audio) mất hơn 30 phút mà vẫn chưa
transcribe xong khi chạy CPU.

**Giải pháp:** phát hiện cảnh báo ctranslate2 gợi ý Apple Metal (MPS) backend có thể nhanh hơn
CPU trên Apple Silicon. Thử nghiệm `device="mps"` thành công — model load trong ~3.7s, int8 tự
động fallback về float16 (bình thường, chỉ là cảnh báo, không phải lỗi). Dùng MPS **không tranh
chấp tài nguyên CPU với các agent khác đang chạy song song**, nên tốc độ gần như không bị ảnh
hưởng bởi tải hệ thống. Toàn bộ 13 file còn lại (trừ file đầu đã lỡ chạy xong bằng CPU) đều dùng
MPS và hoàn thành trong 1–6 phút/file.

Script dùng: `/private/tmp/claude-501/s/223262209492/scratchpad/agentE/transcribe_E_mps.py`
Batch driver: `/private/tmp/claude-501/s/223262209492/scratchpad/agentE/run_batch2.sh`
Log: `/private/tmp/claude-501/s/223262209492/scratchpad/agentE/run_batch2.log`
Transcript thô từng file: `/private/tmp/claude-501/s/223262209492/scratchpad/agentE/<id>.txt`

## 3. Chi tiết từng Bài — kết quả cuối cùng (đã verify, đã ghi JSON)

### Bài 65 — Chuyên Anh 10 Quảng Bình 2024–2025
- **Part 1** (TF, Q1–5) → `l5_E0001`. Đáp án: 1-T, 2-F, 3-T, 4-T, 5-F. ĐÃ GHI.
- **Part 2** (MC, Q6–10) → `l5_E0002`. Đáp án: 6-C, 7-A, 8-B, 9-A, 10-C. ĐÃ GHI.
- Part 3 (Gap filling) — BỎ QUA.

### Bài 66 — Chuyên Anh 10 Quảng Nam 2024–2025 (1 file audio cho cả 3 Part)
- **Part 1** (MC, Q1–5) → `l5_E0003`. Đáp án: 1-C, 2-B, 3-C, 4-A, 5-C. ĐÃ GHI.
- **Part 2** (TF, Q6–10) → `l5_E0004`. Đáp án: 6-T, 7-F, 8-T, 9-F, 10-F. ĐÃ GHI.
- Part 3 (Gap filling) — BỎ QUA.

### Bài 67 — Chuyên Anh 10 Quảng Ninh 2024–2025 (1 file audio cho cả 4 Part)
- Part 1 (Gap filling notes) — BỎ QUA.
- **Part 2** (MC, Q11–15) → `l5_E0005`. Đáp án: 11-C, 12-B, 13-D, 14-C, 15-A. ĐÃ GHI.
- **Part 3** (TF, Q16–20) → `l5_E0006`. Đáp án: 16-F, 17-T, 18-F, 19-T, 20-T. ĐÃ GHI.
- Part 4 (Matching) — BỎ QUA.

### Bài 68 — Chuyên Anh 10 Quảng Trị 2024–2025
- Part 1 (Short-answer mở) — BỎ QUA.
- **Part 2** (TF, Q1–6) → `l5_E0007`. Đáp án: 1-T, 2-T, 3-F, 4-F, 5-F, 6-T. ĐÃ GHI.

### Bài 69 — Chuyên Anh 10 Sóc Trăng 2024–2025
- **Part 1** (MC, Q1–5) → `l5_E0008`. Đáp án: 1-A, 2-C, 3-C, 4-C, 5-A. ĐÃ GHI.
- Part 2 (Gap filling) — BỎ QUA.

### Bài 70 — Chuyên Anh 10 Thanh Hóa 2024–2025
- **Section 1** (TF, Q1–5) → `l5_E0009`. Đáp án: 1-T, 2-F, 3-T, 4-F, 5-F. ĐÃ GHI.
- Section 2 (Gap filling) — BỎ QUA.
- **Section 3** (MC, Q16–20) → `l5_E0010`. Đáp án: 16-B, 17-C, 18-B, 19-D, 20-A. ĐÃ GHI.

### Bài 71 — Chuyên Anh 10 Thừa Thiên Huế 2024–2025
- **Part 1** (MC, Q1–10) → `l5_E0011`. Đáp án: 1-C, 2-C, 3-B, 4-A, 5-C (BỎ), 6-B, 7-A, 8-B, 9-C,
  10-B. **Đã xác nhận với Claude: câu 5 có lỗi in thật trong sách** (lựa chọn A và B in giống hệt
  nhau "They are polite to each other.", chỉ C khác). Theo quyết định của Claude: **đã bỏ câu 5**,
  chỉ giữ 9 câu còn lại (1,2,3,4,6,7,8,9,10). ĐÃ GHI (9 câu).
- Part 2 (Gap filling) — BỎ QUA.

### Bài 72 — Chuyên Anh 10 Tuyên Quang 2024–2025 (đề gốc bỏ Part 1 do không có audio)
- Part 2 (Gap filling) — BỎ QUA.
- **Part 3** (TF, Q16–20) → `l5_E0012`. Đáp án: 16-F, 17-T, 18-T, 19-F, 20-F. ĐÃ GHI.

### Bài 73 — Chuyên Anh 10 Tây Ninh 2024–2025 (1 file audio cho cả 3 Part)
- **Part 1** (MC, Q1–5) → `l5_E0013`. Đáp án: 1-C, 2-A, 3-B, 4-C, 5-A. ĐÃ GHI.
- Part 2 (Gap filling, về cá mập) — BỎ QUA.
- **Part 3** (TF, Q16–20, về Sharon Grady/"Youth Ills") → `l5_E0014`. Đáp án: 16-T, 17-T, 18-F,
  19-T, 20-F. ĐÃ GHI.

### Bài 74 — Chuyên Anh 10 Vĩnh Long 2024–2025 (đề gốc bỏ Section A, B do không có audio)
- **Section C** (MC, Q14–20) → `l5_E0015`. Đáp án: 14-A, 15-B, 16-C, 17-B, 18-A, 19-A, 20-B.
  ĐÃ GHI.

### Bài 75 — Chuyên Anh 10 Vĩnh Phúc 2024–2025 (1 file audio cho cả 3 Section)
- Section 1 (Notes/Form completion) — BỎ QUA.
- **Section 2** (MC, Q11–15, chủ đề công viên đường sắt Winridge) → `l5_E0016`. Đáp án: 11-C,
  12-A, 13-C, 14-C, 15-B. ĐÃ GHI.
- **Section 3** (MC, Q16–20, chủ đề sách hướng dẫn du lịch) → `l5_E0017`. Đáp án: 16-C, 17-B,
  18-A, 19-A, 20-B. ĐÃ GHI.

### Bài 76 — Chuyên Anh 10 Bắc Ninh 2026–2027
→ Toàn bộ BỎ QUA (cả Part I và Part III đều là Gap filling), không có mục nào giữ lại.

### Bài 77 — Chuyên Anh 10 Hà Tĩnh 2026–2027 (1 file audio DUY NHẤT, 1616.62s)
- **Part 1** (MC, Q1–7) → `l5_E0018`. Đáp án: 1-B, 2-D, 3-A, 4-C, 5-B, 6-A, 7-C. ĐÃ GHI (đoạn
  phát lần đầu, phỏng vấn diễn viên Paul Davis, cắt 39.9s–194.4s từ file gốc, 154.5s thành phẩm).
  **Claude đã xác nhận: sách gốc thật sự KHÔNG có Part 2** (nhảy thẳng từ Part 1 sang Part 3, không
  phải lỗi OCR/pdftotext) — không cần tìm thêm Part 2.
- Part 3 (Matching Ann/Brian/Chloe, Q18–25) — BỎ QUA.

### Bài 78 — Chuyên Anh 10 Phú Thọ 2026–2027
- Part 1 (Gap filling notes) — BỎ QUA.
- **Part 2** (MC, Q9–14, chủ đề chế độ ăn Địa Trung Hải) → `l5_E0019`. Đáp án: 9-D, 10-A, 11-B,
  12-A, 13-B, 14-C. ĐÃ GHI. (Lưu ý: audio nội bộ tự gọi là "Part 3" và đánh số câu hỏi 15-20,
  nhưng nội dung khớp chính xác với Part 2/Q9-14 của sách — đã đối chiếu từng câu để xác nhận,
  không dùng số thứ tự trong audio).
- Part 3 (Gap filling) — BỎ QUA.

## 4. Thống kê cuối cùng

- **ĐỦ 19/19 mục đã ghi vào `listening_166_batch_E.json`**: `l5_E0001`–`l5_E0019`, không thiếu id
  nào. Validate bằng `python3 -c "import json; json.load(open(...))"` → OK.
- Tổng cộng phủ: Bài 65, 66, 67, 68, 69, 70, 71 (9/10 câu, bỏ câu 5 do lỗi in), 72, 73, 74, 75, 77
  (Part 1), 78 — đầy đủ. Bài 76 — bỏ qua hoàn toàn (đúng, không có MC/TF nào).
- Tất cả 19 mục đều đã verify: script = transcript thật (whisper, đoạn phát lần đầu, đã loại bỏ
  phần lặp lại/hướng dẫn), đáp án đối chiếu khớp 100% với đáp án gốc trong sách, giải thích viết
  đúng 3 đoạn theo CLAUDE.md (không ghi A/B/C/D gốc, mỗi lựa chọn sai có lý do riêng), audio đã cắt
  + nén AAC mono 24kHz ~40kbps, lưu đúng tên `l5_E00XX.m4a` trong `audio_draft/` (19 file, đã
  kiểm tra độ dài bằng `ffprobe` khớp với đoạn dự kiến cắt).

## 5. Không có thay đổi nào ngoài `tasks/dot49/`

Không git add/commit/push. Chỉ sửa `tasks/dot49/listening_166_batch_E.json`,
`tasks/dot49/bao_cao_agent_E.md`, và các file trong `tasks/dot49/audio_draft/`. Các script tạm
nằm trong `/private/tmp/claude-501/s/223262209492/scratchpad/agentE/`, không nằm trong repo.
