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

## Bổ sung Codex — 2026-12-21

- Đã kiểm kê toàn bộ 28 test nguồn trong `tasks/dot34-source-coverage.json`, bao gồm các phiên bản đã có trong kho và hai bài nguồn thiếu dữ liệu để tạo bài chấm điểm. Part 1 Test 3 chỉ có câu hoàn chỉnh, thiếu lựa chọn. Part 2–3 Test 10 có năm câu nhưng thiếu câu đầu cố định. Giữ nguyên nguồn, không tự tạo phương án hoặc câu mở đầu.
- Đã thêm bản dịch đầy đủ cho 16 đoạn thuộc `r3_0053`–`r3_0056` và 63 đoạn thuộc `r4_0050`–`r4_0058`, trong field `p_vi`. Giao diện hiển thị bản dịch sau khi kiểm tra đáp án, kèm lời giải có sẵn.
- Đã thay nút browser speechSynthesis tạm bằng trình phát audio file trong phần xem lời giải. Audio dùng lại pipeline Edge Neural TTS của `tools/gen_audio.py` qua `tools/gen_reading_audio.py`, tốc độ -12%, AAC mono 24 kHz / 36 kbps, faststart. Không đọc sẵn đáp án khi đang làm bài.
- Có thể tái tạo các audio bài SV bằng `.venv/bin/python tools/gen_reading_audio.py`. Script tái sử dụng file đã sinh, cập nhật đường dẫn sau khi tạo thành công.
- Các cảnh báo nguồn soạn bằng AI và tiêu đề Ecotourism không khớp vẫn được giữ trong hướng dẫn bài.
- Không push, không thay định danh dữ liệu hoặc khóa lưu tiến độ.

### Kiểm tra bổ sung

- Đã sinh và kiểm tra bằng ffprobe đủ 23 file audio, thời lượng từ 20,42 đến 349,01 giây. Danh sách thời lượng nằm ở `tasks/dot34-audio-verification.json`.
- `python3 tools/check_data.py` PASS, `npm run build` PASS.
- Chromium 430×932 đã thử làm bài, kiểm tra đáp án, hiển thị bản dịch cho Public Transport và Practice Makes Perfect. Cả hai không cuộn ngang, audio phát thật và currentTime tăng, không có lỗi media. Đây là kiểm tra bằng trình duyệt tự động, chưa thử trên iPhone vật lý.

### Phủ các bài được tái sử dụng từ kho

- Đối chiếu lại cho thấy Part 4 Test 1 gần nhất với `r3_0011` và Test 2 gần nhất với `r3_0025`. Các bản trong kho đổi thứ tự người nói so với tài liệu, nên giữ nguyên đáp án và thứ tự của bản đã phát hành. Đã sửa manifest sang hai định danh này.
- Bổ sung bản dịch đủ tám đoạn, audio và 14 giải thích cho hai bài tái sử dụng (giải thích trước đây chỉ là dấu gạch). Câu thích ăn một mình của Eating and Cooking có đáp án nguồn thiếu căn cứ rõ trong đoạn văn, đã ghi rõ ở lời giải và giữ nguyên khóa đáp án.
- Bổ sung audio cho bài báo cáo `r2_0021`. Như vậy có 26 bài nguồn được phủ bởi bài luyện hoặc phiên bản có sẵn, với audio đi kèm. Hai test thiếu dữ liệu nguồn vẫn được ghi rõ trong manifest.
- Việc giữ nguyên bài cũ áp dụng cho nội dung câu hỏi, phương án, đáp án, thứ tự và định danh. Hai bài tái sử dụng nêu trên được bổ sung giải thích, bản dịch và audio.
