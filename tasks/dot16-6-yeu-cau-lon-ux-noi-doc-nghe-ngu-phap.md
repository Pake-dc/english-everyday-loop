# Dot 16 — 6 yêu cầu lớn: bỏ chevron, giọng Nghe P3, version switcher, gộp Nói, Ngữ pháp vào thẳng, bỏ đếm giờ+lịch sử luyện tập

## Yêu cầu (nguyên văn, 6 ý)
1. Bỏ ký hiệu "›" ở tất cả các kỹ năng cho gọn.
2. Nghe Part 3: có 2 kiểu giọng nam/nữ nhưng chỉ hiện 1 kiểu — làm thêm 1 kiểu giọng + bổ sung câu hỏi/đáp án phù hợp.
3. Đọc (và các kỹ năng khác): có chỗ ghi "2 version" nhưng không có nút chuyển version — tìm và sửa lỗi này cho mọi trường hợp 3/4/5 version.
4. Nói: đang hiện 5 Part dư 1 (gộp "Luyện theo chủ đề: Tả ảnh & nêu ý kiến" vào Part 2); toàn bộ Nói không có "gợi ý hình ảnh đang miêu tả" — chuyển thành nút "gợi ý câu trả lời" hiện sau khi nộp bài.
5. Ngữ pháp: vào thẳng các dạng, không qua nút trung gian.
6. Mọi bài luyện trong nhóm Kỹ năng: bỏ đếm giờ, không lưu kết quả vào "Kết quả".

## Thay đổi theo từng ý

**1. Bỏ "›"**: xoá 2 chỗ còn lại trong `App.tsx` (thẻ chủ đề và thẻ Part).

**2. Nghe Part 3 — ĐÃ SỬA LẠI, xem mục "Sửa sai" cuối file**: hiểu nhầm ban đầu
("2 kiểu" = nam-nam/nữ-nữ) đã bị gỡ bỏ hoàn toàn. Thực tế Aptis Part 3 chỉ có hội
thoại nam+nữ, khác nhau ở **ai nói trước** (nam nói trước hoặc nữ nói trước) — và dữ
liệu có sẵn (14 bài) đã có cả 2 kiểu đó rồi (9 bài nam nói trước, 5 bài nữ nói trước),
nên không cần soạn thêm nội dung mới.

**3. Version switcher**: các màn hình chủ đề (trừ `g`/`l1` vốn là gộp nhiều câu, không
phải "version") nay kiểm tra `x.items.length > 1` → hiện 1 thẻ với hàng nút "V1 V2 ...
VN" (tự động theo đúng số lượng, không giới hạn 2), mỗi nút chỉ chạy đúng 1 phiên bản
đó (không còn gộp chạy nối tiếp không báo trước). Áp dụng tự động cho mọi Part có
version thật trong dữ liệu: Đọc P2 (13 nhóm), Đọc P4 (13 nhóm), Nghe P4 (15 nhóm), và
cả các chủ đề s5 trùng tên sau khi gộp vào Part 2.

**4. Nói — gộp s5 vào Part 2 + nút gợi ý câu trả lời**:
- `data.ts`: `TopicGroup` thêm field `t: PartCode` (Part thật của từng nhóm, vì giờ
  1 màn hình có thể gộp dữ liệu từ 2 Part). `getTopics('s2')` nay gọi cả `getTopicsRaw
  ('s2')` và `getTopicsRaw('s5')` rồi nối lại — các chủ đề s5 xuất hiện ở cuối danh
  sách Part 2, bấm vào vẫn chạy đúng màn luyện `SpeakingTopicPractice` cũ (starter +
  sample có sẵn). `App.tsx` lọc `s5` khỏi danh sách Part của kỹ năng Nói (còn đúng 4
  Part) và dùng `x.t` thay vì `part` cố định khi tạo phiên luyện.
- Sample answer mới: tạo `public/data/speaking_hints.json` (145 mục, khoá theo
  `norm()` của câu hỏi gốc) — gợi ý câu trả lời ngắn (1-3 câu) cho gần như toàn bộ
  135 câu hỏi thật khác nhau trong s1-s4 của 16 đề thi (câu "Describe the/2 picture(s)"
  dùng 1 gợi ý cấu trúc chung, không bịa chi tiết ảnh cụ thể vì chưa xem từng ảnh).
  `QuestionBody.tsx` thêm nút "💡 Gợi ý câu trả lời" trong card s1-s4, **chỉ hiện sau
  khi đã nhập điểm AI** (đúng yêu cầu "sau khi nộp bài"), tránh lộ gợi ý trước khi tự
  trả lời. Tiện thể sửa 1 lỗi chính tả dữ liệu phát hiện khi đối chiếu: câu hỏi s3 đề
  6 bị dính ký tự thừa "Q1 Describe 2 picturesjkfvfvv" → sửa lại đúng câu gốc.

**5. Ngữ pháp vào thẳng**: thêm helper `partsOf(skillCode)` (loại s5); khi 1 kỹ năng
chỉ có đúng 1 Part (chỉ Ngữ pháp rơi vào trường hợp này), bấm thẻ kỹ năng ở Trang chủ
đi thẳng vào màn chủ đề, bỏ qua màn trung gian chỉ có 1 nút để bấm tiếp; nút quay lại
ở màn chủ đề cũng về thẳng Trang chủ (không dừng ở màn trung gian rỗng).

**6. Bỏ đếm giờ + không lưu lịch sử cho luyện tập (phần đếm giờ đã làm ở dot15; ý
"không lưu vào Kết quả" làm ở đợt này)**: `finishRun` trong `App.tsx` chỉ đẩy
`HistoryEntry` vào `state.hist` khi `current.mock` true — bài luyện nhỏ trong phần Kỹ
năng vẫn hiện điểm ngay màn Kết quả của chính phiên đó, nhưng không còn xuất hiện
trong tab "Kết quả" hay ảnh hưởng xếp hạng CEFR.

## Kiểm tra
`npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1612 id,
l3=18 tăng từ 14). Test bằng Chrome headless (CDP) cho từng ý:
- Không còn "›" ở Trang chủ/màn Part.
- Vào Ngữ pháp đi thẳng tới danh sách chủ đề; quay lại 1 lần về đúng Trang chủ.
- Màn Nói chỉ còn 4 Part; Part 2 có đủ 16 đề thật + 25 chủ đề s5 nối ở cuối (41 chủ
  đề, đúng số `part_counts.json` tự sinh); bấm 1 chủ đề s5 (vd "Bố con đá bóng") vẫn ra
  đúng màn luyện có "Gợi ý mở đầu"/"Câu trả lời mẫu", không có đồng hồ.
- Đọc Part 2: chủ đề "A Famous Actor..." hiện đúng nút V1/V2, bấm V1 chạy 1 mình
  (Mục 1/1) đúng bản V1.
- Nói s1: trước khi nhập điểm AI không có nút gợi ý; sau khi nhập điểm, nút hiện ra,
  bấm vào hiện đúng câu hỏi + gợi ý khớp từng câu.
- Nghe Part 3: 2 chủ đề mới (nam-nam, nữ-nữ) hiện trong "Luyện thêm", có audio sẵn
  ("Audio chuẩn", không phải giọng máy), nhãn lựa chọn đúng "Man A/Man B/Both" và
  "Woman A/Woman B/Both" thay vì "Man/Woman/Both" cố định.
- "Luyện trộn ngẫu nhiên" ở Part 2 Nói vẫn chạy đúng (chỉ trộn trong 16 đề s2 thật,
  chưa gộp thêm pool s5 — xem Phạm vi chưa làm bên dưới).

## Sửa sai (sau khi chủ dự án phản hồi)
Chủ dự án xác nhận: Aptis Part 3 **chỉ có 2 kiểu nam-nữ/nữ-nam** (khác nhau ở thứ tự
nói trước), không có kiểu 2 người cùng giới tính như tôi hiểu nhầm ban đầu. Đã:
- Xoá 4 bài tự soạn sai (`l3_0015`-`l3_0018`) và 4 file audio tương ứng.
- Revert toàn bộ hạ tầng `labels`/`voicePair` đã thêm cho tính năng sai này:
  `types.ts` (`ListeningP3Item.d` về lại đúng kiểu `['M'|'W', string]`), `audio.ts`
  (`getLines`), `QuestionBody.tsx` (nhãn lựa chọn luôn `['Man','Woman','Both']`),
  `gen_audio.py` (bỏ `VOICE_MAN2`/`VOICE_WOMAN2`, về lại logic gốc M→Ryan/W→Sonia).
- Kiểm tra lại 14 bài gốc: đã có sẵn **9 bài nam nói trước + 5 bài nữ nói trước** —
  tức là cả 2 "kiểu" người dùng nói tới đã tồn tại từ trước, không thiếu gì để soạn
  thêm. `l3=14` trở lại như cũ, `tsc`+`build`+`check_data` PASS.

## Phạm vi đã thu hẹp có chủ đích (báo lại chủ dự án)
- **"Luyện trộn ngẫu nhiên" ở Part 2 Nói chưa trộn chung với pool s5** — vẫn chỉ
  trộn trong 16 đề thật s2 như trước khi gộp, vì gộp pool 2 kiểu dữ liệu khác nhau
  (WritingSpeakingTask của s2 và SpeakingTopicItem của s5) vào 1 lượt trộn ngẫu nhiên
  cần đổi cấu trúc dữ liệu sâu hơn, rủi ro cao hơn lợi ích cho tính năng này. Các chủ
  đề s5 vẫn luyện được bình thường qua danh sách chủ đề, chỉ riêng nút trộn ngẫu
  nhiên chưa gồm chúng.
- **Gợi ý câu trả lời cho câu "Describe the/2 picture(s)"** chỉ là hướng dẫn cấu
  trúc chung (mô tả bối cảnh/nhân vật/hành động), không mô tả nội dung cụ thể từng
  ảnh — vì chưa xem hết toàn bộ ảnh đề (s2/s3, ~32 ảnh) để tránh bịa sai chi tiết.
