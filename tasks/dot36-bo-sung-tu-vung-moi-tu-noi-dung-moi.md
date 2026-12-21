# Đợt 36 — Bàn giao Codex: quét bổ sung Từ vựng mới từ nội dung mới thêm

Trạng thái: **Đã hoàn tất — chưa commit/push**

## Yêu cầu gốc (chủ dự án, 2026-12-21)
Trong đợt nội dung mới thêm gần đây (Ngữ pháp 1210 câu Đợt 30, giải thích chuẩn 766 câu Đợt 35, đề
Đọc mới Đợt 34) có nhiều từ vựng/cụm từ chưa có trong "Từ vựng mỗi ngày" — quét lại, soạn bổ sung
vào `public/data/vocab_learn.json` để người học luyện thêm.

## Bối cảnh
- `vocab_learn.json` hiện có **862 từ đơn** (`words`, id `vw_0001`...`vw_0862`) + **307 cụm từ/thành
  ngữ** (`phrases`, id `vp_0001`...`vp_0308`, field `topic` là `"general"` hoặc `"idiom"`).
- Lần quét gần nhất toàn diện là Đợt 27 (quét mọi file `public/data/*.json` lúc đó). Sau đó có thêm
  nhiều nội dung mới:
  - Đợt 28/30: Ngữ pháp từ 598 → hiện tại 3822 câu (riêng Đợt 30 thêm 1210 câu từ 2 tài liệu Google
    Docs "chuyên đề 1-25" — lúc đó **chỉ trích thành ngữ** (184 cụm) vào `phrases`, **chưa quét từ
    đơn mới** trong các câu này).
  - Đợt 34: thêm 13 bài Đọc mới (`reading_p3.json` r3_0053-0056, `reading_p4.json` r4_0050-0058) +
    2+8 bài bộ "sv2026" (`reading_p1.json`, `reading_p2.json`).
  - Đợt 35: viết lại giải thích (`e`) cho 766 câu Ngữ pháp — phần dịch tiếng Việt trong các giải
    thích này có thể gợi ý thêm nghĩa/cách dùng từ hay.

## Việc cần làm
1. Quét từ vựng (từ đơn + cụm động từ/cụm từ cố định/thành ngữ) xuất hiện trong nội dung các câu hỏi
   tiếng Anh (field `q`, `o`, `p`, `s`, `f`... tuỳ từng file) của:
   - `public/data/grammar.json` — ưu tiên các câu có `id` dạng `g_0XXX` số thứ tự lớn hơn khoảng
     2612 (phần thêm ở Đợt 30 trở đi) và các câu `g_adv_*` (phần "Nâng cao" thêm sau).
   - `public/data/reading_p1.json`, `reading_p2.json`, `reading_p3.json`, `reading_p4.json` — các
     id mới: `r1_sv2026_*`, `r2_sv2026_*`, `r3_0053`-`r3_0056`, `r4_0050`-`r4_0058`.
   - Có thể quét thêm các file khác (`listening_*`, `writing_*`, `speaking_*`) nếu còn dư thời gian,
     nhưng ưu tiên 2 nguồn trên trước vì chắc chắn có nội dung mới nhất.
2. Lọc trùng với 862 từ đơn + 307 cụm từ đã có (so sánh không phân biệt hoa/thường, cả dạng số ít/
   số nhiều/biến thể động từ đơn giản — vd đã có "achieve" thì không thêm lại "achieved"/"achieving"
   trừ khi nghĩa/cách dùng khác hẳn đáng để ghi riêng).
3. Với mỗi từ/cụm mới, thêm vào đúng mảng (`words` cho từ đơn, `phrases` cho cụm động từ/cụm cố
   định/thành ngữ) theo đúng format hiện có:
   ```json
   { "w": "...", "pos": "v|n|adj|adv|phr.v|idiom...", "vi": "nghĩa tiếng Việt chính xác, ngắn gọn",
     "topic": "general" (hoặc "idiom" cho thành ngữ), "ex": "" (có thể để trống hoặc câu ví dụ ngắn),
     "id": "vw_0863" (tiếp tục số thứ tự, không trùng id cũ) }
   ```
4. **Không tự bịa nghĩa** — nghĩa tiếng Việt phải đúng với cách từ đó được dùng trong câu nguồn đã
   trích ra (có thể dùng `ex` để ghi lại câu gốc làm ví dụ, giúp chủ dự án đối chiếu).
5. Không sửa/xoá bất kỳ mục nào đã có sẵn trong `words`/`phrases` — chỉ **thêm vào cuối** mỗi mảng.

## Quy tắc bắt buộc (từ `CLAUDE.md`)
- Sửa xong **bắt buộc chạy**: `python3 tools/check_data.py && npm run build` — phải PASS.
- Không tự bịa nội dung — nếu không chắc nghĩa 1 từ, bỏ qua từ đó, không đoán đại.
- Không đổi `id`/cấu trúc của bất kỳ mục cũ nào.

## Kết quả cần báo lại
- Số từ đơn mới + số cụm từ mới đã thêm, kèm vài ví dụ tiêu biểu.
- Nguồn quét (file nào, phạm vi id nào) để Claude Code tiện đối chiếu khi QC.
- Kết quả `check:data` + `build`.
- Không tự `git push`.


## Kết quả Codex ngày 2026-12-21

- Đã thêm **341 từ đơn** (`vw_0863`–`vw_1203`) và **143 cụm từ/thành ngữ** (`vp_0309`–`vp_0451`). Tổng kho hiện có **1203 từ đơn + 450 cụm từ**. Kho cụm từ vốn khuyết ID `vp_0112`, nên số lượng không bằng số cuối ID.
- Quét **3224 câu Ngữ pháp** thuộc `g_adv_*` (và kiểm tra nhánh `g_` có số >2612), cùng **23 bài Reading mới** gồm 2 `r1_sv2026_*`, 8 `r2_sv2026_*`, 4 `r3_0053`–`r3_0056`, 9 `r4_0050`–`r4_0058`.
- Chọn các từ/cụm hữu ích từ phần tiếng Anh, soạn nghĩa theo cách dùng trong nguồn. Không lấy bản dịch tiếng Việt làm nguồn từ tiếng Anh. Không mở rộng sang các phần Nghe/Nói/Viết trong đợt này.
- Lọc trùng không phân biệt hoa/thường, số nhiều, các biến thể động từ và một số biến thể chính tả Anh/Mỹ. Giữ riêng danh từ `finding` (kết quả nghiên cứu) với động từ `find` đã có vì khác từ loại và nghĩa.
- Mỗi mục mới có `ex` lấy từ nguồn. Với câu điền chỗ trống, điền đúng phương án nguồn để tạo câu ví dụ. Các câu có lỗi đã ghi nhận ở báo cáo QC Đợt 35 được bỏ qua khi chọn ví dụ. Các ứng viên chưa tìm được ví dụ rõ ràng được bỏ qua.
- Dùng các từ loại hiện được app hỗ trợ, gồm `n`, `v`, `adj`, `adv`, `conj`, `expr`, `phr.v`, `idiom`. Các cụm danh từ/tính từ được ghi `expr`, không thêm loại mới vào giao diện.
- Đối chiếu từng object xác nhận **toàn bộ 862 từ + 307 cụm cũ giữ nguyên**, đúng thứ tự và ID; chỉ nối thêm vào cuối hai mảng.
- Ví dụ từ mới: `ecotourism` = du lịch sinh thái; `sustainability` = tính bền vững; `pollen` = phấn hoa; `contemplation` = sự suy ngẫm sâu sắc; `hazardous` = nguy hiểm.
- Ví dụ cụm mới: `at one's own pace` = theo nhịp độ phù hợp với bản thân; `take stock of` = xem xét và đánh giá lại; `drift apart` = dần xa cách nhau; `on the house` = được cửa hàng mời miễn phí.
- Chi tiết 484 mục bổ sung, file/ID/trường nguồn, ví dụ và các ứng viên bỏ qua nằm tại **`tasks/dot36/provenance.json`**. Có SHA-256 các file nguồn tại thời điểm quét để đối chiếu.
- `python3 tools/check_data.py` **PASS** — 6508 ID duy nhất, Ngữ pháp vẫn 3822 câu.
- `npm run build` **PASS**.
- Chưa commit/push. Không sửa mã giao diện, câu hỏi hoặc dữ liệu các kỹ năng khác.
