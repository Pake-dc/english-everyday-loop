# dot29 — Tái cấu trúc Trang chủ, Thi thử, Từ vựng mỗi ngày, Kỹ năng Đọc/Nghe

**Trạng thái:** QC (Dev đã triển khai, Claude Code QC + đã deploy, chờ nghiệm thu trên iPhone thật) · Mở ngày 2026-12-21

## Nguồn yêu cầu

Chủ dự án gửi nguyên văn (giữ đúng thứ tự gốc):

> Trang chủ (luôn ở trang kĩ năng): Tùy chỉnh giao diện (cỡ chữ - sáng tối) | Banner: gợi ý học từ vựng mỗi ngày | Nhóm các kĩ năng chính (6 kĩ năng như giao diện hiện nay)
> Thi thử: rút gọn còn 3 dạng: Nhanh (thời gian 30 phút - chỉnh lại số câu phù hợp) - Rút gọn (tương tự thi thử nhưng lược bỏ phần NÓI) - Thi Thử (y chang đề thi thật bên ngoài)
> Kết quả: đổi tên thành CEFR Level và giữ giao diện hiện tại
> —
> Footer luôn duy trì toàn bộ khi sử dụng ở các trang con của kĩ năng
> —
> Trang chủ/Từ vựng mỗi ngày: rút gọn còn 2 banner nhỏ, trong đó có 2 dạng là 30 câu trắc nghiệm và 50 câu trắc nghiệm (không đảo 2 dạng anh-việt và việt-anh). Mỗi từ xuất hiện 1 lần, tăng số lượng lựa chọn từ 4 đáp án lên 6 đáp án lựa chọn.
> —
> Kỹ năng/Đọc: kiểm tra lại màu sắc và cần làm lại cho đồng nhất. (Kèm ảnh chụp màn Đọc Part 3.) Trong trang này, thêm button chọn phiên bản 1/2/3/4 nếu có trên 2 phiên bản; nếu chỉ có phiên bản 1 thì chỉ hiện "phiên bản 1" — loại bỏ thao tác chọn phiên bản.
> —
> Kỹ năng/Nghe: (kèm ảnh chụp màn Nghe Part 2) toàn bộ kỹ năng Nghe thêm 1 button "Transcript" ngay bên dưới mà không cần hiển thị đáp án, nào bấm vào button thì hiển thị ngay. Đầu trang sẽ có 2 phiên bản: tốc độ đọc bình thường và tốc độ đọc nhanh — với tốc độ đọc nhanh thì sẽ có hiệu ứng chữ chạy theo transcript như ảnh/video dưới (kèm 1 video TikTok tham khảo kiểu "shadowing": phụ đề câu hiện tại được bôi nổi bật + dịch tiếng Việt bên dưới, chạy theo audio). Fix lại chọn phiên bản tương tự kỹ năng Đọc.

2 ảnh và 1 video tham khảo đã xem trực tiếp (không đính kèm lại file ở đây, mô tả trong từng mục bên dưới).

## Vai trò: Claude = BA/QC — không code trực tiếp. Dev (Codex) code sau khi các điểm "Cần hỏi" được chủ dự án chốt.

---

## 29.1 — Trang chủ (màn Kỹ năng)

**Hiện trạng** (`App.tsx` ~dòng 687-720): đã có `.hero-banner` với nút cỡ chữ "Aa ⌄" + nút sáng/tối (`.headerUtils`), banner hiện đang quảng bá "Học từ mới mỗi ngày" (đổi từ dot27), và lưới `.skillTile` 6 kỹ năng.

**Đối chiếu yêu cầu:** Có vẻ khớp sẵn gần hết (tùy chỉnh giao diện + banner + lưới 6 kỹ năng đã có). Điểm cần confirm: banner hiện tại quảng bá tính năng "Học từ mới" (lô 20/40 từ) — yêu cầu mới nói banner này là "gợi ý học từ vựng mỗi ngày", và mục 29.4 bên dưới mô tả một tính năng tách biệt "Từ vựng mỗi ngày" (2 banner nhỏ 30/50 câu). Cần chốt: banner trang chủ dẫn vào tính năng nào trong 2 tính năng (hay cả hai)? Xem câu hỏi Q1 cuối file.

**AC (acceptance criteria) sơ bộ:**
- Trang chủ giữ đúng 3 khối theo thứ tự: thanh tùy chỉnh giao diện → banner gợi ý từ vựng → lưới 6 kỹ năng.
- Không đổi hành vi 6 thẻ kỹ năng hiện có.

---

## 29.2 — Thi thử: rút còn 3 dạng

**Hiện trạng** (`src/data.ts` `MOCK_CONFIGS`): 4 dạng —
- `5` "Nhanh" — 5 phút (g4, r1×1, l1×2, w1×1, s1×1 — rất ít câu)
- `30` "Vừa" — 30 phút
- `60` "Dài" — 60 phút
- `full` "Thi thử" — 162 phút, đủ 5 phần (g25, r35, l40, w50, s12)

**Yêu cầu mới:** còn 3 dạng —
1. **Nhanh** — đổi thời lượng 5→**30 phút**, "chỉnh lại số câu phù hợp" (chưa cho số cụ thể).
2. **Rút gọn** — giống cấu hình `full` (162 phút, đề thật) nhưng **bỏ hẳn phần Nói (s)**.
3. **Thi Thử** — giữ nguyên `full` y như hiện tại.

→ Về bản chất: xoá cấu hình `30` "Vừa" và `60` "Dài", đổi `5` "Nhanh" thành 30 phút với số câu mới, thêm 1 cấu hình `full` không Nói gọi là "Rút gọn".

**Cần hỏi trước khi giao Dev** (xem Q2, Q3, Q4 cuối file): số câu cụ thể cho "Nhanh" 30 phút; thời lượng hiển thị cho "Rút gọn" sau khi bỏ Nói; xử lý lịch sử (`localStorage` hist) của các lượt làm cũ với `mockId` `30`/`60` không còn tồn tại (không được crash màn CEFR Level/Kết quả).

**AC sơ bộ:**
- Màn "Thi thử" chỉ còn đúng 3 ô: Nhanh / Rút gọn / Thi Thử.
- "Rút gọn" không có bất kỳ câu Part Nói nào trong suốt bài làm và màn chấm điểm.
- Lượt làm cũ (mockId `30`/`60`) trong lịch sử không làm vỡ giao diện (hiện bình thường hoặc có ghi chú "cấu hình cũ", tuỳ chốt với chủ dự án).

---

## 29.3 — "Kết quả" → đổi tên "CEFR Level"

**Yêu cầu:** chỉ đổi tên hiển thị, giữ nguyên toàn bộ giao diện/logic `ResultView`.

**AC:** mọi nơi hiển thị nhãn "Kết quả" (tiêu đề màn, tab, nút điều hướng nếu có chữ "Kết quả") đổi thành "CEFR Level". Không đổi bố cục, màu, logic tính điểm.

---

## 29.4 — Footer luôn hiện ở trang con của Kỹ năng

**Cần QC trước:** kiểm tra xem hiện tại footer có bị ẩn/mất khi vào trang con (vd màn làm bài `Runner.tsx`, màn chọn phiên bản, màn chủ đề con) hay không — ảnh chụp ví dụ chủ dự án gửi (Đọc Part 3, Nghe Part 2) đều không thấy footer ở cuối màn hình khi cuộn hết. Nếu đúng đang mất thì đây là bug cần Dev sửa: thêm `<Footer/>` (nếu đã có component) hoặc phần tương đương vào layout của toàn bộ trang con kỹ năng, không chỉ màn chủ đề/trang chủ.

**AC:** Cuộn xuống cuối bất kỳ trang con nào trong Kỹ năng (đang làm bài, màn chọn phiên bản, màn xem lại câu) đều thấy đúng 1 footer giống nhau, không lặp, không đè lên nút hành động cuối trang (vd nút "Kiểm tra đáp án"/"Bài tập tiếp theo").

---

## 29.5 — "Trang chủ/Từ vựng mỗi ngày"

**Hiện trạng:** Hiện KHÔNG có tính năng tên "Từ vựng mỗi ngày" độc lập. Tính năng gần nhất là **"Học từ mới"** (`VocabLearn.tsx`, dot25 + rút gọn ở dot27): chọn lô 20 từ (40 câu) hoặc 40 từ (80 câu), trắc nghiệm 2 chiều Anh-Việt/Việt-Anh **đảo ngẫu nhiên**, mỗi câu hiện **4 đáp án**.

**Yêu cầu mới:** "rút gọn còn 2 banner nhỏ" với 2 dạng — **30 câu trắc nghiệm** và **50 câu trắc nghiệm** (số câu khác hẳn 40/80 hiện có), **không đảo** 2 chiều Anh-Việt/Việt-Anh, **mỗi từ xuất hiện 1 lần** trong 1 lượt, và tăng từ **4 lên 6 đáp án** mỗi câu.

**Cần hỏi (Q5-Q7 cuối file):**
- Đây có phải là sửa trực tiếp tính năng "Học từ mới" hiện có (đổi 20/40 từ → 30/50 câu, bỏ đảo chiều, 4→6 đáp án), hay là một tính năng mới tách biệt đặt ở trang chủ, song song với "Học từ mới"?
- "Không đảo 2 dạng Anh-Việt/Việt-Anh" nghĩa là gì: chỉ hỏi 1 chiều cố định (vd luôn Anh→Việt) trong cả lượt, hay vẫn trộn ngẫu nhiên nhưng không đổi chiều giữa chừng theo 1 quy luật đang có (vd hiện tại có đang đảo theo công thức cố định, cần xem code)?
- 30/50 câu có phải luôn lấy từ pool gộp "words + phrases" như dot27 đã gộp, hay tách riêng?

**AC sơ bộ (sẽ chốt lại số liệu sau khi trả lời câu hỏi trên):**
- Màn chọn chỉ còn đúng 2 lựa chọn: 30 câu / 50 câu (không còn các số khác).
- Trong 1 lượt, không có từ nào lặp lại ở 2 câu khác nhau.
- Mỗi câu hiện đúng 6 lựa chọn đáp án (1 đúng + 5 nhiễu), đủ dữ liệu nhiễu không trùng nghĩa với đáp án đúng.
- Chiều hỏi (Anh→Việt hay Việt→Anh) theo đúng quy tắc đã chốt với chủ dự án, không đổi nửa chừng theo kiểu hiện tại.

---

## 29.6 — Kỹ năng/Đọc

### a) Màu sắc chưa đồng nhất
**Cần QC trước khi giao Dev:** chụp lại toàn bộ Part 1-4 của Đọc (Light + Dark) và liệt kê cụ thể điểm lệch tông (vd nhãn "LUYỆN TẬP" header xanh ngọc nhưng card phiên bản lại dùng tông tím của `--brand` ở nơi khác, hay viền `.card`/dropdown "Chọn..." không đồng bộ độ bo góc/màu). Không sửa mò theo cảm tính — liệt kê bằng ảnh trước.

### b) Bộ chọn phiên bản 1/2/3/4
**Hiện trạng** (theo ghi chú code `App.tsx` ~dòng 454, từ dot17): logic hiện tại coi 1 nhóm chủ đề có `items.length > 1` mới là "nhiều phiên bản" và hiện màn chọn riêng; nếu chỉ có 1 item thì (cần xác minh lại) có thể đã bỏ qua màn chọn. Ảnh chụp chủ dự án gửi cho thấy khi vào bài vẫn hiện tiêu đề tĩnh "EXTREME SPORTS — PHIÊN BẢN 1" ngay trên đầu bài — chưa rõ đây là từ 1-phiên-bản (đúng ý muốn) hay có nút chọn phía trên bị cắt mất trong ảnh.

**Yêu cầu:** nếu chủ đề có ≥2 phiên bản → hiện nút chọn 1/2/3/4 (giữ cơ chế 2 bước thẻ→chọn phiên bản đã có từ dot17). Nếu chỉ có đúng 1 phiên bản → **không hiện bất kỳ thao tác chọn nào**, chỉ hiện nhãn tĩnh "Phiên bản 1".

**AC:**
- Chủ đề Đọc có 1 phiên bản: vào thẳng bài làm, không có màn/nút chọn phiên bản nào, tiêu đề bài hiện "Phiên bản 1" dạng text tĩnh.
- Chủ đề Đọc có ≥2 phiên bản: giữ nguyên luồng 2 bước (thẻ chủ đề → màn chọn phiên bản) đã có, hiện đủ nút 1/2/3/4 tương ứng số phiên bản thật.

---

## 29.7 — Kỹ năng/Nghe

### a) Nút "Transcript"
**Yêu cầu:** thêm nút "Transcript" ngay dưới khu vực nghe audio, KHÔNG lộ đáp án câu hỏi — bấm vào mới hiện nội dung transcript của bài nghe.

**Cần hỏi (Q8):** dữ liệu transcript đã có sẵn trong các file `listening_p1-4.json` chưa, hay cần soạn/bổ sung thêm? (BA cần đọc 1 file mẫu để xác nhận trường dữ liệu trước khi viết AC chi tiết cho Dev.)

**AC sơ bộ:**
- Nút "Transcript" hiện ngay dưới khối audio, mặc định transcript ẩn.
- Bấm vào hiện transcript đầy đủ bài nghe; transcript không chứa đáp án đúng/sai của câu hỏi (chỉ là lời thoại gốc).
- Bấm lại có thể ẩn đi (toggle) — cần chốt với chủ dự án có cần ẩn lại được không hay chỉ hiện 1 chiều.

### b) 2 chế độ tốc độ: bình thường / nhanh (karaoke-style)
**Yêu cầu:** đầu trang có 2 lựa chọn "tốc độ đọc bình thường" và "tốc độ đọc nhanh". Ở tốc độ nhanh, chữ transcript chạy/bôi nổi bật theo tiến độ audio (tham khảo hiệu ứng "Phụ đề/Shadowing" trong video TikTok gửi kèm: câu hiện tại được viền nổi bật + dịch tiếng Việt hiện ngay dưới câu gốc, cuộn theo thời gian thực).

**Cần hỏi (Q9-Q11):**
- "Tốc độ đọc nhanh" là đổi `playbackRate` của audio (phát nhanh hơn thật), hay giữ nguyên tốc độ audio và chỉ thêm hiệu ứng chữ chạy theo kịp nhịp đọc hiện có?
- Hiệu ứng "chữ chạy theo transcript" có bắt buộc cần timestamp theo từng câu/từ trong audio (như video mẫu có mốc 00:00, 00:04, 00:11...) — dữ liệu timestamp này có sẵn chưa hay cần làm mới?
- Bản dịch tiếng Việt hiện kèm dưới mỗi câu transcript (như video mẫu) — có cần bổ sung bản dịch cho toàn bộ transcript Nghe hay chỉ hiện transcript tiếng Anh?

**AC sơ bộ (chốt lại sau khi có timestamp/dữ liệu):**
- Mặc định vào bài Nghe ở chế độ "tốc độ đọc bình thường".
- Chuyển sang "tốc độ đọc nhanh" bật hiệu ứng transcript chạy theo audio, không crash khi bài không có timestamp (ẩn hẳn tuỳ chọn "nhanh" nếu thiếu dữ liệu, không hiện nút chết).

### c) Đồng bộ bộ chọn phiên bản với Đọc
**Yêu cầu:** "fix lại chọn phiên bản tương tự kỹ năng Đọc" — tức cơ chế chọn phiên bản ở Nghe hiện chưa khớp với 29.6(b). Cần QC so sánh trực tiếp hành vi 2 trang trước khi giao Dev, liệt kê điểm khác biệt cụ thể.

**AC:** Nghe áp dụng đúng quy tắc 29.6(b) (ẩn thao tác chọn khi chỉ có 1 phiên bản, hiện 1/2/3/4 khi có nhiều).

---

## Việc cần hỏi chủ dự án trước khi giao Dev

1. Banner "gợi ý học từ vựng mỗi ngày" ở trang chủ dẫn vào tính năng nào: "Học từ mới" (VocabLearn hiện có) hay tính năng "Từ vựng mỗi ngày" mới (2 banner 30/50 câu, mục 29.5) — hay cả 2 cùng tồn tại ở 2 chỗ khác nhau?
2. "Nhanh" 30 phút cần bao nhiêu câu mỗi phần (Ngữ pháp/Đọc/Nghe/Viết/Nói)? Có cần giữ tỷ lệ giống cấu hình "Vừa" cũ (30 phút, g6/r9/l7/w5/s3) hay đổi khác?
3. "Rút gọn" (full trừ Nói) hiển thị thời lượng bao nhiêu phút (162 phút trừ phần Nói mất khoảng bao lâu)?
4. Lượt làm cũ trong lịch sử với mockId `30` ("Vừa")/`60` ("Dài") giờ không còn cấu hình tương ứng — có cần xử lý gì đặc biệt trên màn CEFR Level (giữ nguyên hiển thị cũ, hay ẩn, hay gắn nhãn "cấu hình cũ")?
5. Mục 29.5 là sửa trực tiếp "Học từ mới" hiện có hay là tính năng tách biệt mới?
6. "Không đảo 2 dạng Anh-Việt/Việt-Anh" — nghĩa là cố định 1 chiều trong cả lượt, hay vẫn trộn nhưng theo quy tắc khác với hiện tại?
7. 30/50 câu lấy từ pool nào — gộp words+phrases như hiện tại hay tách riêng?
8. Dữ liệu transcript Nghe đã có sẵn trong JSON chưa hay cần soạn thêm?
9. "Tốc độ đọc nhanh" là tăng tốc audio thật hay chỉ hiệu ứng hiển thị?
10. Timestamp theo câu/từ cho hiệu ứng chữ chạy — có sẵn chưa hay cần làm mới (và làm cho bao nhiêu bài)?
11. Có cần bản dịch tiếng Việt kèm transcript (như video mẫu) không, hay chỉ transcript tiếng Anh?

## Kiểm tra hiện trạng trước triển khai (Codex, 2026-12-21)

- Chrome ở viewport 430×932, Light và Dark: đã mở bài luyện của cả 4 Part Đọc (8 ảnh chụp). Footer mất ở cả 8 trường hợp; thanh hành động `.dock` dính cách đáy 8px, nên phải bố trí lại khi hiện footer.
- Đọc: header Luyện tập dùng xanh ngọc `--practice` nhưng thanh tiến độ, nút Kiểm tra đáp án/Bài tập tiếp theo vẫn dùng tím `--brand`. Part 2 còn dùng nền tím cho câu cố định và thẻ kéo/thả, khác tông các card Part 1/3/4. Trong Dark Mode header xanh ngọc sáng dùng chữ trắng, cần tăng tương phản chữ. Màu trạng thái đúng/sai cần giữ theo token chung.
- Phiên bản: Đọc và Nghe đã dùng chung luồng chọn theo số item trong nhóm. Không cần tạo luồng riêng mới. Có nhóm 5 phiên bản thật ở Đọc P4 (Mountains / Mountain Summits), Nghe P2 (protect the environment), Nghe P4 (Managing Financial Spending); bộ chọn phải hiện đầy đủ. Một số chủ đề chỉ còn một item nhưng nhãn nguồn ghi phiên bản 2/3 (Children and Exercises, Job and Training, use the internet); cần hiển thị theo quy tắc một phiên bản của AC mà vẫn bảo toàn id và nội dung nguồn.
- Nghe: 283 bài P1, 43 bài P2, 14 bài P3 và 51 bài P4 đều có audio và lời thoại (`script`/`sp`/`d`). Tổng 391 bài. Chưa có timestamp theo câu hay bản dịch lời thoại tương ứng trong JSON; trường `vi` của P1 là ghi chú tiếng Việt của câu hỏi/đáp án, không dùng làm bản dịch transcript. Transcript hiện có chỉ hiện sau khi chấm/xem lại.
- Từ vựng: pool gộp 985 mục, có 969 từ/cụm từ duy nhất sau chuẩn hóa chữ thường và khoảng trắng. Cần lọc trùng theo từ, không chỉ theo id; các phương án nhiễu phải lọc trùng nghĩa, đủ 6 lựa chọn.
- Thi thử: cấu hình Vừa 30 phút thực tế đang dùng g15, r1×1/r2×1/r3×1, l1×6/l2×1, w1×1/w2×1, s2×1. Có thể dùng trực tiếp cho Nhanh. Rút gọn bỏ Nói 12 phút còn 150 phút. `loadState` lọc lịch sử theo tên mock, cần bổ sung tên mới và giữ các tên cũ.

Đề xuất chốt với chủ dự án: thay Học từ mới bằng Từ vựng mỗi ngày, 30/50 câu Anh→Việt cố định từ pool gộp; Nhanh dùng cấu hình Vừa hiện tại, Rút gọn 150 phút, bảo toàn lịch sử; Nghe nhanh 1.25×, bật/tắt Transcript, tô sáng câu theo mốc ước tính nếu chưa có timestamp và sử dụng bản dịch khi có nguồn. Chờ xác nhận các lựa chọn trước khi triển khai theo yêu cầu của task.

## Chốt yêu cầu của chủ dự án và triển khai Dev

Chủ dự án xác nhận ngày 2026-12-21:
- Từ vựng mỗi ngày: sửa trực tiếp Học từ mới, 30/50 câu, cho chọn Anh → Việt hoặc Việt → Anh, cố định chiều trong lượt, 6 đáp án. Dùng pool gộp hiện tại; ưu tiên từ chưa đánh dấu thuộc, lọc từ trùng và phương án trùng nghĩa theo dữ liệu.
- Thi thử: Nhanh dùng cấu hình Vừa 30 phút hiện tại; Rút gọn 150 phút (bỏ Nói); Thi Thử 162 phút. Giữ lịch sử cũ. Rút gọn có điểm 3 kỹ năng /150, không tính bậc CEFR chung 4 kỹ năng.
- Nghe: thay chế độ nhanh trong đặc tả ban đầu bằng tốc độ bình thường và chậm (0,75×). Transcript bật/tắt, tô sáng và cuộn theo tiến độ audio ở cả hai tốc độ. 391 bài đều đã có audio, nên dùng chính file hiện tại với playbackRate 0,75 (giữ cao độ) để tạo giọng đọc chậm trực tiếp. Chưa có timestamp theo câu chính xác: tô sáng theo mốc ước tính từ thời lượng file và lượng lời thoại, có ghi chú trên giao diện. Chưa có bản dịch lời thoại tương ứng trong dữ liệu nguồn. Chế độ làm bài Thi thử giữ tốc độ và giới hạn nghe cũ; Transcript có ở luyện tập và sau khi nộp bài.
- Đọc/Nghe: hiển thị đúng số phiên bản thật (kể cả nhóm 5 phiên bản), một phiên bản vào thẳng bài với nhãn tĩnh, dùng chung đường dẫn chọn hiện có. Footer tiếp tục hiện khi luyện tập, dock thao tác bố trí trên footer, có xác nhận khi chuyển tab đang làm dở.
- Trang chủ giữ điều chỉnh giao diện, banner Từ vựng mỗi ngày và lưới 6 kỹ năng; tab lịch sử đổi thành CEFR Level.

Dev đã sửa `src/App.tsx`, `src/data.ts`, `src/types.ts`, `src/storage.ts`, `src/audio.ts`, `src/components/{VocabLearn,QuestionBody,Runner,ResultView}.tsx`, `src/styles.css`. Giữ toàn bộ id và khóa lưu trữ. `npm run check:data` PASS (4607 id), `npm run build` PASS. Kiểm thử Chrome 430×932: 30 câu Anh→Việt và 50 câu Việt→Anh đủ 6 đáp án mỗi câu, không lặp prompt; 3 cấu hình thi đúng số phần/thời lượng; 4 Part Đọc Light/Dark có footer, dock không đè footer; nhóm Đọc/Nghe 5 phiên bản; cả 4 Part Nghe phát audio 0,75×, tô sáng và bật/tắt lời thoại; tải lại đúng phiên bản đã chọn, xem lại câu vẫn có footer; lịch sử Vừa/Dài cũ và bài Rút gọn hiển thị. Chờ QC trên iPhone thật.
