# Đợt 27 — Mở rộng layout mới sang "Thi thử" + gộp "Học từ mới" + mở rộng kho từ vựng

> Claude Code code trực tiếp (Codex đang lỗi, tiếp tục ngoại lệ như đợt 25-26).

## 1. Yêu cầu chủ dự án (nguyên văn, tóm tắt theo từng ý)
1. Nhiều màn ở "layout mới" (đợt 26) thể hiện tốt — áp dụng tiếp cho các màn còn lại.
2. Màn "Thi thử" chưa có banner — thêm banner kiểu mới, **giữ nguyên 4 chế độ** đã setup từ đầu
   (Nhanh 5p / Vừa 30p / Dài 60p / Thi thử đầy đủ).
3. Ở màn "Kỹ năng", đổi nội dung banner thành quảng bá **Học từ vựng**; gộp toàn bộ từ vựng (từ đơn +
   cụm từ) thành **1 nhóm duy nhất**, chỉ còn 2 nút chọn: **20 từ** / **40 từ**.
4. Màn "Kết quả" **giữ nguyên bản cũ** (không áp layout mới) — chủ dự án thấy giao diện hiện tại ổn hơn.
5. Số từ vựng còn ít — quét lại **toàn bộ** nội dung đề (không chỉ riêng phần luyện "Từ vựng" mà cả
   Nghe/Viết/Nói/Ngữ pháp/Đọc), bổ sung từ mới.

## 2. Đã làm

### 2.1 Màn "Thi thử" — thêm banner, giữ nguyên 4 chế độ
- Thêm `.hero-banner.mini` phía trên danh sách (dùng chung ảnh nền/án màu với banner trang chủ,
  biến thể thấp hơn) — nội dung: "Mô phỏng đề thi / Chọn thời lượng phù hợp".
- Đổi 4 ô chế độ từ `.card.mk` (hàng ngang đơn giản) sang `.examRow` (icon tròn ⏱ + tiêu đề + mô tả
  ngắn lấy từ `MOCK_DESC` có sẵn + nhãn thời gian) — **không đổi** `MOCK_CONFIGS`/logic chọn chế độ,
  bấm vào vẫn vào đúng màn chi tiết như cũ.
- Màn chi tiết (bấm vào 1 chế độ) giữ nguyên, không sửa.

### 2.2 Màn "Kỹ năng" — banner đổi thành quảng bá từ vựng
- Nội dung banner cũ ("Chào bạn, mình học nhé!") đổi thành "Học từ mới mỗi ngày" + mô tả ngắn + nút
  CTA "Học ngay →" bấm thẳng vào "Học từ mới".
- Bỏ khối "Học thêm" + thẻ "Học từ mới" phía dưới lưới kỹ năng (trùng chức năng với CTA trên banner,
  gộp lại cho gọn, tránh 2 điểm vào trùng nhau).
- Lưới 6 thẻ kỹ năng giữ nguyên như đợt 26.

### 2.3 Gộp "Học từ mới" thành 1 nhóm, chọn lô 20/40
- Viết lại `src/components/VocabLearn.tsx`:
  - Bỏ khái niệm 2 nhóm `words`/`phrases` tách riêng — gộp thành 1 pool duy nhất (từ đơn + cụm động
    từ/cụm từ trộn chung), vẫn hiển thị loại từ (danh/động/tính/.../cụm động từ) trên từng thẻ.
  - Màn đầu ("start") chỉ còn **2 nút**: **20 từ** (40 câu) và **40 từ** (80 câu) — không còn màn
    "chọn nhóm" như trước.
  - `localStorage` (`aptis_vocab_learn_v1`): đổi shape từ `{learned:{words,phrases}, batch:{words,
    phrases}}` sang `{learned: string[], batch: string[]|null}` — có code **tự chuyển đổi dữ liệu cũ**
    (gộp 2 mảng `learned.words`/`learned.phrases` cũ thành 1 mảng) để người đã dùng bản trước không bị
    mất tiến trình "đã thuộc".
  - Luồng làm bài/tổng kết/danh sách tra cứu (bao gồm gợi ý từ đồng nghĩa liên kết `vocab_v1-v4.json`)
    giữ nguyên hành vi, chỉ bỏ tham số "nhóm".

### 2.4 Mở rộng kho từ vựng — quét toàn bộ (không chỉ riêng mục luyện "Từ vựng")
- Quét lại **toàn bộ** `public/data/*.json` (trừ `vocab_learn.json`/`vocab_synonym_links.json`/
  `part_counts.json` do đây là file tự sinh/metadata): gồm cả `listening_p1-4.json`,
  `listening_extra.json`, `writing_club_p1-4.json`, `writing_hints.json`, `speaking_hints.json`,
  `speaking_p2_topics.json`, `exams_writing_speaking.json`, `reading_p1-4.json`, `grammar.json`,
  `vocab_v1-4.json` — đúng yêu cầu "không chỉ quét riêng phần từ vựng".
- Lọc bỏ từ chức năng/ngữ pháp quá cơ bản (the, and, is, to...), bỏ các mảnh tiếng Việt lẫn vào do
  cách quét theo tín hiệu "có từ tiếng Anh phổ biến trong câu" (một số câu song ngữ lẫn cả 2 thứ
  tiếng), loại trùng với 616 mục đã có ở đợt 25.
- Soạn tay thêm **352 từ đơn + 17 cụm động từ/cụm từ mới** (ưu tiên tần suất xuất hiện thật cao trong
  toàn bộ đề, bao gồm nhiều từ chỉ xuất hiện trong Nghe/Viết/Nói mà đợt trước chưa có, ví dụ:
  `faithfully`, `due to`, `look forward to`, `according to`, `make a living`, `well-being`,
  `convenience`, `ingredient`, `volunteer`, `exhibition`...).
- **Tổng sau đợt 4: 862 từ đơn + 123 cụm động từ/cụm từ = 985 mục** (tăng từ 616).

## 3. Kiểm tra trước khi deploy
- `python3 tools/check_data.py`: `OK: 2593 id duy nhất | ... vocab_learn.words=862,
  vocab_learn.phrases=123` — không trùng `(từ, loại)`, không trùng id toàn cục.
- `npx tsc --noEmit`: sạch.
- `npm run build`: thành công.
- Test bằng Chrome headless (CDP), chụp ảnh Light + Dark mode cho: trang chủ (banner từ vựng mới),
  màn chọn 20/40 từ (xác nhận đúng 985 mục, đúng 2 nút), màn làm bài lô 40 từ (xác nhận "Câu 1/80"),
  màn "Thi thử" (banner mới + đủ 4 chế độ cũ), bấm vào 1 chế độ vẫn ra đúng màn chi tiết như cũ.
  Không phát hiện lỗi hiển thị/console.

## 3.1 Sửa thêm: màn "Kết quả" bị ăn theo màu mới ngoài ý muốn
Sau khi xem bản deploy, chủ dự án phản hồi màn "Kết quả" "giống bản mới" — dù markup của
`renderResults` không hề bị đổi ở đợt 26-27, nhưng mảng màu banner (`.hero`), vòng tròn xếp hạng
(`.rank`) và ô bậc đang chọn (`.ladder span.sel`) đều đang **dùng chung biến `--brand`** toàn cục —
nên khi đợt 26 đổi `--brand` từ xanh dương sang tím/indigo, 3 chỗ này cũng đổi màu theo dù không ai
chủ động sửa chúng. Chủ dự án thấy màu xanh dương cũ đẹp hơn ở riêng màn này.
- Fix: gắn cứng lại màu xanh dương gốc (`#2563eb` sáng / `#4f7fff` tối) trực tiếp vào 3 rule đó
  (`.hero`, `.rank`, `.ladder span.sel`), không còn phụ thuộc biến `--brand` nữa — để dù sau này có
  đổi tông màu thương hiệu toàn app, màn Kết quả vẫn giữ nguyên màu xanh dương như bản gốc.
- Nút "Kiểm tra ngay" (`.btn`) vẫn dùng `--brand` chung (tím mới) như mọi nút khác trong app — không
  đổi riêng, để đồng bộ với phần còn lại của giao diện.
- Test: seed dữ liệu lịch sử giả (1 lượt Thi thử đủ 4 kỹ năng, bậc B2) qua `localStorage`, chụp ảnh
  Light + Dark — xác nhận banner/vòng tròn/ô bậc chọn đã về đúng xanh dương gốc.

## 3.2 Sửa thêm: card xanh "Xếp hạng" không hiện khi lượt gần nhất là Nhanh/Vừa/Dài
Chủ dự án gửi ảnh thực tế trên web: lượt gần nhất là "Nhanh · 5 phút" thì card xanh đầu trang "Kết
quả" không hiện (chỉ có nút "Kiểm tra ngay" + danh sách) — khác với ảnh mẫu trước đó. Đây **không
phải lỗi** mà đúng thiết kế cũ (card CEFR chỉ hiện khi có lượt "Thi thử" đầy đủ, vì Nhanh/Vừa/Dài
không đủ câu để tính bậc CEFR đáng tin) — nhưng khi hỏi lại, chủ dự án chọn **hiện thêm card này cho
cả Nhanh/Vừa/Dài**, chỉ đổi nội dung cho phù hợp (không có bậc CEFR, chỉ hiện số câu đúng).
- Đổi `renderResults` (App.tsx): lấy lượt gần nhất là `state.hist[0]` (mảng này vốn chỉ chứa 4 loại
  Nhanh/Vừa/Dài/Thi thử do `loadState` đã lọc theo tên, nên phần tử đầu luôn là lượt mock mới nhất,
  không cần lọc theo `mockId` như code cũ nữa).
- Nếu lượt gần nhất là Nhanh/Vừa/Dài (rút gọn): hiện card xanh "Số câu đúng gần nhất" + tên lượt +
  số câu đúng/tổng (cộng từ Ngữ pháp+Đọc+Nghe, giống cách tính ở màn chi tiết `ResultView.tsx`),
  **không hiện dải A0-C** (không áp dụng CEFR cho bài rút gọn).
- Nếu lượt gần nhất là Thi thử đầy đủ và đã đủ điểm xếp bậc: giữ nguyên card "Xếp hạng gần nhất" +
  dải A0-C như trước.
- Test: dựng 3 kịch bản bằng `localStorage` giả lập — chỉ có Nhanh (đúng ảnh chủ dự án gửi), chỉ có
  Thi thử đầy đủ, và Thi thử đầy đủ mới hơn Nhanh cũ hơn (kiểm tra đúng thứ tự ưu tiên lượt mới
  nhất) — cả 3 đều hiện đúng card tương ứng, Light + Dark đều ổn.

## 3.3 Sửa thêm: thêm bậc CEFR ước tính thô cho Nhanh/Vừa/Dài
Sau khi xem bản "Số câu đúng" (mục 3.2), chủ dự án phản hồi vẫn muốn thấy 1 chữ bậc (A0-C) chứ
không chỉ số câu đúng, dù biết bài rút gọn sẽ chỉ là ước tính thô.
- Viết hàm `roughLevel(correct, total)` (App.tsx, tách biệt hoàn toàn khỏi `rank()`/`lvl()` gốc
  trong `scoring.ts` — không đụng cách tính điểm Thi thử đầy đủ): quy đổi % câu đúng sang 1 trong 6
  bậc theo mốc 10/30/50/70/90%.
- Card Nhanh/Vừa/Dài giờ có đủ: vòng tròn bậc ước tính + dải A0-C (tô đậm bậc ước tính) + số câu
  đúng/tổng bên phải, giống hệt bố cục card Thi thử đầy đủ — kèm 1 dòng ghi chú nhỏ "chỉ là ước tính
  rất thô" để không gây hiểu lầm đây là bậc chính xác như Thi thử thật.
- Test: dựng 2 kịch bản (0/11 đúng như ảnh chủ dự án gửi → ra A0; 8/11 đúng ~73% → ra B2) xác nhận
  bậc đổi đúng theo tỷ lệ, Light+Dark đều hiển thị rõ ràng.

## 3.4 Đảo ngược: bỏ màu xanh dương riêng, quay lại dùng chung màu tím thương hiệu
Sau khi xem bản có cả bậc ước tính (mục 3.3), chủ dự án phản hồi ngược lại mục 3.1: card
"Bậc"/"Xếp hạng" + dải A0-C ở trang Kết quả đang lệch tông màu xanh dương so với phần còn lại của
app (toàn bộ dùng tông tím từ đợt 26). Hỏi lại xác nhận đúng ý này (so với phương án khác là chỉ ô
ghi chú cam bị lạc tông) — chủ dự án chọn: **card xanh dương khác màu tím chung**.
- Bỏ phần cố định màu xanh dương (`#2563eb`/`#4f7fff`) đã thêm ở mục 3.1 cho `.hero`, `.rank`,
  `.ladder span.sel` — trả lại dùng chung `var(--brand)`/`var(--brand-l)`/`var(--brand-d)`/
  `var(--brand-glow)` như mọi nơi khác trong app.
- Kết quả: card "Bậc ước tính"/"Xếp hạng gần nhất", vòng tròn bậc, dải A0-C và nút "Kiểm tra ngay"
  giờ cùng 1 tông tím nhất quán trong cả 2 theme sáng/tối.
- **Lưu ý cho lần sau**: mục 3.1 và 3.4 là 2 yêu cầu trái ngược nhau từ chính chủ dự án trong cùng 1
  phiên làm việc (lúc đầu muốn giữ xanh dương riêng, sau xem lại thấy lệch tông nên đổi ý) — không
  phải Claude Code làm sai, chỉ ghi lại để nếu có yêu cầu đổi màu Kết quả lần nữa thì hỏi kỹ trước.

## 3.5 Thêm: nút sáng/tối thủ công + popover chọn cỡ chữ (theo 2 icon của mockup)
Chủ dự án: "giao diện mẫu có 2 chế độ sáng và tối, có button nhỏ để chọn cỡ chữ, fix theo 2 icon đó
đi". Trước đây app chỉ đổi màu theo `@media (prefers-color-scheme: dark)` (hệ điều hành quyết định,
người dùng không tự chọn được), và nút cỡ chữ là 1 dải 4 pill luôn mở (A/A+/A++/A+++).
- **Chuyển toàn bộ dark-mode sang class `.dark` trên `<html>`** thay vì `@media`: rà soát thấy đúng
  6 khối `@media (prefers-color-scheme: dark)` trong `styles.css` (biến `:root`, icon mũi tên
  `<select>`, `.hero-banner` + 3 phần con, `.skillTile` + 2 phần con) — đổi cả 6 thành `html.dark ...`.
  Mặc định lần ghé đầu vẫn theo đúng hệ điều hành (không đổi hành vi cũ), chỉ khác là giờ người dùng
  bấm nút có thể tự chọn, ghi nhớ lại cho lần sau.
- Thêm script nhỏ chặn ở `<head>` của `index.html` (chạy trước khi React render) để gắn class
  `.dark` ngay từ đầu, tránh nháy sáng→tối.
- File mới `src/theme.ts`: `isDark()`/`toggleTheme()`, lưu lựa chọn vào `localStorage` khoá
  `aptis_theme_v1` (không đụng `aptis_v2`/`aptis_active_v1` theo quy định `CLAUDE.md`).
- `ThemeToggle` (nút tròn hình mặt trời/mặt trăng) + `FontSizeControl` đổi từ dải pill luôn mở sang
  `<details>/<summary>` dạng "Aa ⌄" mở popover 4 lựa chọn có dấu tick — đúng kiểu 2 icon trong
  mockup — thêm ở `src/components/Icons.tsx`, đặt chung trong `.headerUtils` ở đầu mỗi màn.
- **Lỗi phát hiện khi tự kiểm tra bằng ảnh chụp**: popover cỡ chữ mở ra nhưng bị `.hero-banner` (có
  `isolation: isolate` + animation `rise` — cả 2 đều tự tạo stacking context riêng) vẽ đè lên trên,
  dù chính popover đã đặt `z-index: 20`. Khắc phục bằng cách gắn `position: relative; z-index: 30`
  thẳng vào `.headerUtils` để toàn bộ khối (gồm popover bên trong) được nâng lên 1 stacking context
  cao hơn `.hero-banner`, không chỉ riêng popover. Đã xác nhận lại bằng ảnh chụp: popover hiện đúng
  đè lên banner, không còn bị ẩn.
- Đã kiểm tra: mở popover + chọn từng cỡ chữ (áp dụng ngay), bấm nút sáng/tối (đổi ngay cả app),
  tải lại trang (lựa chọn theme được nhớ lại qua `localStorage`) — cả giao diện sáng và tối ban đầu.
  `tsc`+`npm run build`+`check_data.py` đều PASS (41 module, có thêm `theme.ts`).

## 4. Chưa làm (ngoài phạm vi lần này)
- Các màn làm bài thực tế (Đọc/Nghe/Viết/Nói/Ngữ pháp) và màn chi tiết 1 chế độ Thi thử vẫn dùng bố
  cục cũ (chỉ ăn theo tông màu chung) — mockup có bố cục sidebar riêng cho các màn này nhưng rủi ro
  cao nếu đổi vì ảnh hưởng trực tiếp lúc luyện thi thật, như đã nêu ở đợt 26.
- Nghĩa tiếng Việt của 369 mục mới vẫn là bản tự soạn (`draft`), đợi chủ dự án rà lại.
