# Đợt 34 — Nhập thêm đề Đọc từ "Đề cập nhật READING - APTIS SV new.docx"

Trạng thái: **Xong** (đã commit, chưa push).

## Yêu cầu gốc (chủ dự án, 2026-12-21)
Tìm thấy tài liệu `../Source de thi/Suu tam/Đề cập nhật READING - APTIS SV new.docx`, giải đề rồi
đưa vào web app theo đúng style hiện có (đáp án, giải thích, dịch); cập nhật vào các phần luyện tập
phù hợp. Giao 1 agent nền xử lý.

## Đã làm (agent nền `a2758aac9b4fbd284`, Claude Code tự kiểm độc lập trước khi commit)
- Đọc toàn bộ tài liệu docx (qua Python `zipfile` + regex, không có `pandoc` trên máy), đối chiếu kỹ
  với dữ liệu sẵn có để tránh trùng: phát hiện Test 1-2 Part 1 và Test 1-8 Part 2 của tài liệu **đã
  được nhập từ trước** (bộ "sv2026", do Codex làm song song, xem phần "Lưu ý" bên dưới) → không
  thêm lại.
- Thêm **4 bài** vào `reading_p3.json` (Part 4 gốc — 4 người A/B/C/D nêu ý kiến, câu hỏi "Who...?"):
  `r3_0053`-`r3_0056`.
- Thêm **9 bài** vào `reading_p4.json` (Part 5 gốc — ghép tiêu đề cho từng đoạn văn): `r4_0050`-
  `r4_0058`. 3 bài cuối (Flow State v3, Practice Makes Perfect v1, Ecotourism v4) lấy từ đoạn tài
  liệu tự ghi chú "ĐỀ CHƯA HOÀN THIỆN... CHƯA CÓ GIÁO VIÊN XÁC NHẬN, ĐỀ SOẠN BẰNG AI" — đã copy đúng
  nguyên văn (không bịa thêm) nhưng giữ nguyên chú thích cảnh báo này trong field `instr` để người
  học biết.
- Bài "Ecotourism" (Test 9 Part 5): phần "Headings" in ở đầu tài liệu không khớp với phần ANSWER
  (có vẻ lỗi dán nhầm từ bài khác) — agent dùng đúng 7 tiêu đề ghi trong ANSWER (khớp logic với nội
  dung từng đoạn), ghi chú rõ trong `instr`.
- **Không thêm audio cho Đọc**: xác nhận qua `types.ts`/`QuestionBody.tsx` là tính năng hoàn toàn
  mới (chưa có field `audio` hay UI player nào cho Đọc), agent tự đánh giá rủi ro cao so với lợi ích
  ở quy mô sửa 1 task nhỏ → báo lại thay vì làm liều, để lại cho task riêng nếu cần.
- Claude Code tự kiểm lại (không chỉ tin báo cáo agent): so từng object xác nhận 49 item Part 5 cũ +
  52 item Part 4 cũ giữ nguyên 100% nội dung (chỉ đổi cách thụt lề JSON do agent ghi lại bằng
  `json.dump` khác tham số), đúng số lượng item mới thêm vào cuối mảng, không trùng/không thiếu id.
- `check:data` + `build` PASS (r3: 52→56, r4: 49→58, các số khác không đổi).

## Lưu ý quan trọng — Codex đang làm song song (không đụng vào)
Trong lúc agent chạy, phát hiện Codex đang sửa `reading_p1.json`/`reading_p2.json` (thêm bộ đề
"sv2026") và `src/components/QuestionBody.tsx` (thêm nút "🔊 Nghe tiếng Anh" dùng
**browser `speechSynthesis`**, khác hẳn chuẩn audio edge-tts của dự án trong `CLAUDE.md`). Claude
Code **không commit** các file này (để Codex tự hoàn thiện), chỉ commit đúng phần `reading_p3.json`
+ `reading_p4.json` + `part_counts.json` của task này (commit `2edabb9`).

**Cần chủ dự án lưu ý khi Codex xong việc kia**: nút nghe dùng browser TTS có chất lượng thấp hơn
nhiều so với audio edge-tts hiện có ở phần Nghe, và không nhất quán chuẩn audio toàn app. Nên cân
nhắc đổi sang `tools/gen_audio.py` nếu muốn đồng bộ.

## Việc còn treo
- Audio cho Đọc (Part 2/3/4) — chưa làm, cần task riêng nếu chủ dự án muốn.
- Chưa `git push` — gộp cùng các commit Đợt 33 khác khi chủ dự án xác nhận.
