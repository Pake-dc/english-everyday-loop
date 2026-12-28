# Báo cáo Agent F — Bài 079–092, Sách 166 đề Listening (tiếp tục sau khi bị rate-limit)

## Bối cảnh
Đây là lượt tiếp tục của agent F sau khi lượt chạy trước bị dừng giữa chừng do rate limit
(không phải lỗi của agent). Khi vào việc, phát hiện các tiến trình whisper chạy nền (background
bash) của lượt trước **vẫn còn sống** trong scratchpad (`/private/tmp/.../scratchpad/agentF/`) và
tiếp tục transcribe ngầm — đã tận dụng lại toàn bộ transcript đã/đang được các tiến trình đó tạo ra
thay vì transcribe lại từ đầu, tiết kiệm rất nhiều thời gian.

`listening_166_batch_F.json` trước khi làm đã có 5 mục (l5_F0001–l5_F0005, thuộc Bài 80 Question I/II,
Bài 84 I, Bài 88 Part 2, Bài 91 Part II). Lượt này bổ sung thêm **14 mục mới** (l5_F0006–l5_F0019),
nâng tổng số lên **19 mục**. File JSON đã được validate hợp lệ (`python3 -c "import json; json.load(...)"`)
và đã kiểm tra mọi `audio` trỏ đúng tới file tồn tại trong `audio_draft/`, mọi `a` (answer index) hợp lệ.

## Các mục ĐÃ GIỮ (19 mục, bao gồm 5 mục cũ + 14 mục mới)

| id | Bài | Đề gốc · Part | Dạng | Số câu |
|---|---|---|---|---|
| l5_F0001 (cũ) | 80 | HSG 9 Thanh Hóa 2019-2020 · Question I | MC | 5 |
| l5_F0002 (cũ) | 80 | HSG 9 Thanh Hóa 2019-2020 · Question II | T/F | 5 |
| l5_F0003 (cũ) | 84 | HSG 9 Hải Dương 2020-2021 · I | MC | 5 |
| l5_F0004 (cũ) | 88 | HSG 9 Quảng Ninh (bảng B) 2020-2021 · Part 2 | MC | 5 |
| l5_F0005 (cũ) | 91 | HSG 9 Bắc Ninh 2021-2022 · Part II | MC | 5 |
| l5_F0006 | 84 | HSG 9 Hải Dương 2020-2021 · IV | MC | 5 |
| l5_F0007 | 86 | HSG 9 Nghệ An (bảng B) 2020-2021 · Part 1 | T/F | 2 |
| l5_F0008 | 86 | HSG 9 Nghệ An (bảng B) 2020-2021 · Part 3 | MC | 10 |
| l5_F0009 | 88 | HSG 9 Quảng Ninh (bảng B) 2020-2021 · Part 3 | T/F | 5 |
| l5_F0010 | 89 | HSG 9 Thái Nguyên 2020-2021 · Part 1 | MC | 5 |
| l5_F0011 | 87 | HSG 9 Quảng Nam 2020-2021 · Part 2 | MC | 5 |
| l5_F0012 | 85 | HSG 9 Nghệ An (bảng A) 2020-2021 · Part 1 | T/F | 2 |
| l5_F0013 | 90 | HSG 9 Bà Rịa – Vũng Tàu 2021-2022 · Part I | MC | 6 |
| l5_F0014 | 81 | HSG 9 Bắc Giang 2020-2021 · Part 1 | MC | 5 |
| l5_F0015 | 81 | HSG 9 Bắc Giang 2020-2021 · Part 2 | MC | 5 |
| l5_F0016 | 92 | HSG 9 Gia Lai 2021-2022 · Part 3 | MC | 5 |
| l5_F0017 | 87 | HSG 9 Quảng Nam 2020-2021 · Part 3 | T/F | 5 |
| l5_F0018 | 85 | HSG 9 Nghệ An (bảng A) 2020-2021 · Part 3 | MC | 5 |
| l5_F0019 | 91 | HSG 9 Bắc Ninh 2021-2022 · Part III | T/F | 5 |

Tất cả đều đã được transcribe bằng faster-whisper (model `small`) từ audio thật, đối chiếu từng câu
với câu hỏi + đáp án gốc trong PDF (`pdftotext -layout` các trang 138–163 cho câu hỏi, 336–346 cho
đáp án) — **mọi đáp án khớp 100% với đáp án gốc trong sách**, không có điểm nào phải đoán/bịa. Audio
đã cắt đúng đoạn phát lần đầu (bỏ phần lặp lại "Now listen again" và các câu hướng dẫn), nén AAC mono
24kHz ~40kbps, lưu vào `audio_draft/l5_F00XX.m4a`.

Lưu ý về Bài 85 và Bài 86 Part 1: sách gốc chỉ in 2 câu T/F (câu 1–2) cho phần "Part 1" dù hướng dẫn ghi
"questions 1–5" — đã đối chiếu với đáp án gốc (chỉ có đáp án cho câu 1, 2: T, T) nên xác nhận đây là lỗi
của sách gốc (in thiếu câu 3–5), không phải lỗi transcribe. Đã giữ nguyên 2 câu như sách, không tự bịa
thêm 3 câu còn thiếu.

Audio của Bài 85 Part 1 và Bài 86 Part 1 dùng chung một đoạn nói (radio travel, Megan Singleton) —
đây là điều có thật trong sách gốc (cả hai đề đều dùng chung bài nghe này), không phải trùng lặp do lỗi.

## Các mục BỎ QUA (không trích xuất) và lý do

- **Bài 79**: Part 1 (gap filling – hotel booking form), Part 2 (gap filling – concert festival notes).
  Cả hai đều là dạng điền từ, không phải MC/T-F → bỏ theo phạm vi đợt 49.
- **Bài 80**: Question III (gap filling – điền từ vào đoạn văn) → bỏ.
- **Bài 82**: Part 1 (chọn tranh minh họa — cần ảnh, không có sẵn) → bỏ; Part 2 (gap filling – broken
  bones) → bỏ; Part 3 vốn đã bị sách gốc tự lược bỏ do không có file nghe (ghi chú ngay trong sách).
- **Bài 83**: Part II (gap filling – class project về nhựa) → bỏ. (Part I — xem mục "Chưa hoàn
  thành" bên dưới, KHÔNG phải bỏ qua mà là chưa kịp xử lý do hết thời gian transcribe.)
- **Bài 84**: II (gap filling – holiday booking form), III (notes completion – health centre record) → bỏ.
- **Bài 85**: Part 2 không tồn tại trong sách (ghi chú "Đề gốc còn Part 2 nhưng không có file nghe nên
  được lược bỏ" — lỗi đánh số, thực chất phần MC 21–25 và phần ghép đôi 26–30 đều được sách gọi là
  "Part 3" lần lượt). Phần ghép đôi (matching, câu 26–30: surgeon/vision/sport/ageing/career study với
  6 opinion A–F) → bỏ vì là dạng Matching, không phải MC/T-F.
- **Bài 86**: tương tự Bài 85, không có Part 2 trong sách (do không có audio).
- **Bài 87**: Part 1 (gap filling – accommodation agency form) → bỏ.
- **Bài 88**: Part 1 (gap filling – cycling club notes) → bỏ.
- **Bài 89**: Part 2 (gap filling có word-bank – TV quiz show) → bỏ dù có word bank vì bản chất vẫn là
  điền từ, không phải chọn A/B/C/D; Part 3 (table/notes completion – geography course) → bỏ.
- **Bài 90**: Part II (gap filling – hedgehog presentation, "NO MORE THAN THREE WORDS") → bỏ.
- **Bài 91**: Part I (gap filling – new sports centre notes) → bỏ. Part II (MC) đã giữ từ trước
  (l5_F0005). Part III (T/F, "the man and woman are close friends"...) đã giữ, mục mới l5_F0019 —
  verify khớp đáp án gốc 1F,2T,3F,4T,5F.
- **Bài 92**: Part 1 (chọn tranh minh họa — cần ảnh) → bỏ; Part 2 (gap filling – media influence) → bỏ.

## Việc CHƯA HOÀN THÀNH do máy quá tải (hết thời gian phiên)

**Bài 83, Part I** (MC, 8 câu, "Listen to people talking in eight different situations" — HSG 9 Hà
Tĩnh 2020-2021): audio nguồn `Bai 083 - HSG 9 tinh Ha Tinh 2020-2021.mp3` dài ~23 phút (gồm cả Part I
và Part II trong cùng 1 file). Tiến trình whisper transcribe file này đã chạy hơn 40 phút liên tục
(CPU bị chia sẻ rất thấp ~20-80% do nhiều agent khác cùng chạy whisper song song — tại một thời điểm đã
đếm được >10 tiến trình `transcribe*.py` cùng chạy trên máy) nhưng vẫn KHÔNG kịp xong trước khi phải kết
thúc phiên này. Đã quyết định dừng theo đúng hướng dẫn "không cố làm bằng mọi giá khi máy quá tải",
KHÔNG tự bịa transcript.

→ Việc còn lại cho agent/Claude tiếp theo: file `/private/tmp/claude-501/s/223262209492/scratchpad/agentF/083.txt`
có thể đã hoàn thành sau khi phiên này kết thúc (tiến trình nền vẫn tiếp tục chạy độc lập) — nên kiểm
tra trước, nếu có rồi thì chỉ cần đối chiếu đáp án gốc Part I (1B,2C,3B,4A,5A,6C,7B,8C), tìm mốc thời
gian Part I (8 câu đầu, trước khi chuyển sang Part II về Hannah/plastic — tìm câu nhắc "class project"
hoặc "Hannah" làm mốc chia), cắt audio, viết JSON theo đúng format các mục đã có (id tiếp theo:
`l5_F0020`). Nếu transcript chưa có / đã bị dọn dẹp, cần transcribe lại từ đầu bằng whisper venv
(`/private/tmp/claude-501/s/223262209492/scratchpad/whisper-venv/bin/python`, model `small`).

## Điểm cần Claude xác nhận thêm
- Bài 85/86 Part 1 chỉ có 2 câu T/F (không phải 5 câu như hướng dẫn đề bài ghi) — đã xác nhận đây là lỗi
  in thiếu của sách gốc (đối chiếu đáp án chỉ có 2 đáp án), không phải lỗi trích xuất. Xin Claude xác
  nhận có chấp nhận giữ các mục 2-câu này không, hay muốn bỏ hẳn vì "thiếu" so với tiêu chuẩn thông
  thường (5 câu/section).
- Chưa chạy `tools/check_data.py` theo đúng quy ước (chỉ cần khi merge vào `public/data/` thật) — việc
  này để Claude làm khi gộp dữ liệu chính thức.

## Vị trí file
- JSON: `tasks/dot49/listening_166_batch_F.json` (19 mục, đã validate JSON hợp lệ, đã kiểm tra mọi audio
  tồn tại và mọi answer index hợp lệ bằng script Python).
- Audio: `tasks/dot49/audio_draft/l5_F0001.m4a` → `l5_F0019.m4a`.
- Transcript thô còn giữ lại (tham khảo, không bắt buộc): `/private/tmp/claude-501/s/223262209492/scratchpad/agentF/*.txt`
  (lưu ý đây là thư mục scratchpad, có thể bị dọn dẹp bất kỳ lúc nào — bao gồm cả `083.txt` nếu nó kịp
  hoàn thành sau khi phiên này kết thúc).
