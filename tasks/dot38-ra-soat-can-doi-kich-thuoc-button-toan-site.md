# Đợt 38 — Rà soát & chỉnh lại toàn bộ kích thước/bố cục button trên site

Trạng thái: **Đổi tên "Bộ đề N": Xong. Rà soát button: Claude Code đã tự rà soát vòng 2 (xem mục dưới) — chưa tìm thêm lỗi rõ ràng, vẫn cần chủ dự án chụp ảnh cụ thể nếu còn thấy vấn đề.**

## Vòng 2 — Claude Code tự rà soát sâu hơn (2026-12-21, Codex đang bận task 37)
Chủ dự án yêu cầu Claude Code tự giúp xử lý task này trong lúc chờ Codex. Đã dựng `npm run preview`
+ Chrome headless (CDP) và đi qua nhiều tổ hợp hơn vòng 1:
- Độ rộng: 360×800, 375×812, 768×1024 (vòng 1 mới có 430/1440).
- Cả 2 theme sáng/tối.
- Cỡ chữ lớn nhất "A+++ · Rất lớn" (root 20px, vòng 1 chưa test) — đây là nơi dễ lộ lỗi nhất vì mọi
  kích thước dùng `rem` sẽ phóng to 25%.
- Màn hình đã đi qua: Trang chủ (lưới + danh sách kỹ năng), Ngữ pháp (danh sách chủ đề + pill Cơ
  bản/Nâng cao + màn làm bài + dock 2-3 nút), Thi thử (3 `examRow`), Từ vựng mỗi ngày (màn chọn +
  quiz 6 đáp án ở cả 360px và 768px), Đọc Phần 4 (danh sách + màn chọn phiên bản + câu hỏi), Đọc
  Phần 2 (màn kéo/chạm xếp câu, cả dock 2 nút bị xuống 2 dòng ở cỡ chữ lớn nhất), Viết (đề + khung
  AI chấm điểm + nút "Gợi ý câu trả lời").

**Kết quả:** không phát hiện button nào vỡ layout (đè chữ, tràn ra ngoài khung, chồng lên nhau).
Trường hợp đáng chú ý nhất: ở cỡ chữ "Rất lớn" + màn 360px, 2 nút trong `.dock` (vd "Kiểm tra đáp
án" / "Bài tập tiếp theo") xuống 2 dòng thay vì 1 — nhưng cả 2 nút trong cùng hàng đều xuống dòng
như nhau nên chiều cao vẫn khớp nhau, không bị lệch/vỡ, chỉ là chữ dồn lại (coi là suy biến hợp lý
của responsive, không phải lỗi). Ngoài ra xác nhận lại phát hiện vòng 1 (`.dock` sticky che một
phần câu hỏi khi cuộn dở) — vẫn giữ nguyên nhận định là thiết kế cố ý, không sửa.

Vẫn **không tìm thêm được lỗi cụ thể nào khác** sau khi mở rộng phạm vi kiểm tra đáng kể so với
vòng 1. Đề nghị: nếu chủ dự án vẫn thấy "chưa cân đối", xin chụp ảnh màn hình nào/lúc nào/thiết bị
nào cụ thể — tránh đoán mò sửa CSS đã được tinh chỉnh qua nhiều đợt trước (rủi ro gây lỗi mới ở chỗ
đang đúng). `tsc` + `build` PASS (không đổi code, chỉ kiểm tra).

## Vòng 3 — chủ dự án gửi ảnh chụp cụ thể, tìm ra lỗi thật (2026-12-21)
Chủ dự án gửi 3 ảnh chụp màn hình desktop (cỡ ~1900px) cho thấy lỗi mà vòng 1+2 chưa phát hiện vì
chưa test ở độ rộng desktop lớn (>1000px). Dựng lại CDP, đo chính xác `getBoundingClientRect()`/
`getComputedStyle()` của `.dock` để xác định nguyên nhân gốc trước khi sửa:

**Lỗi 1 — nút trong `.dock` (thanh nút nổi cuối màn làm bài) để trống 1 khoảng ở bên phải tại màn
hình rộng.** Nguyên nhân gốc xác nhận bằng số đo: `.dock` dùng CSS Grid
`grid-template-columns: repeat(auto-fit, minmax(min(42%,190px), 1fr))`. Khi dock có thêm 1 phần tử
chiếm trọn hàng (`grid-column:1/-1`, vd nút "Xem lại câu đã làm" hoặc dòng chữ "Nhập điểm AI chấm…"),
phần tử đó khiến trình duyệt coi MỌI cột đều "có nội dung" nên Grid không co (collapse) cột trống
nữa — kết quả: ở màn hình rộng Grid tạo ra 3 cột bằng nhau, 2 nút thường chỉ chiếm 2/3 cột đầu, cột
thứ 3 bỏ trống = khoảng trắng chết nhìn thấy trong ảnh (đo được bằng `gridTemplateColumns` trả về
`"253px 253px 253px"` dù chỉ có 1-2 nút thật). Ở màn hình hẹp (test vòng 1+2: 360-768px) Grid chỉ
tạo đúng 2 cột nên không lộ ra.
**Sửa:** đổi `.dock` từ CSS Grid sang Flexbox (`display:flex; flex-wrap:wrap`) + mỗi nút
`flex:1 1 min(42%,190px)`, phần tử chiếm trọn hàng dùng `flex-basis:100%` thay cho `grid-column`.
Flexbox không có khái niệm "cột ẩn" nên không bị lỗi này — đã xác nhận lại bằng số đo thật (nút giờ
chiếm đủ 100% bề rộng, không còn khoảng trắng) ở cả màn rộng (1200px, trường hợp 1 nút và 3 nút) lẫn
màn hẹp (360px, không đổi hành vi so với trước).

**Lỗi 2 — phần "gợi ý trả lời"/"bản dịch"/"thứ tự đúng" bị chia làm 2 cột hẹp khó đọc, chữ nhìn như
bị nhỏ lại.** Nguyên nhân: class `.why` dùng `display:flex` theo hàng ngang, thiết kế ban đầu cho nội
dung ngắn kiểu "Đáp án: C" (1 dòng). Nhưng 1 số chỗ nhét 2 khối nội dung dài vào cùng `.why` (nhãn
câu hỏi + đoạn gợi ý; "Bản dịch" + đoạn dịch; audio + "Thứ tự đúng") khiến Flex chia đôi thành 2 cột
hẹp thay vì xếp chồng — y hệt lỗi chủ dự án chỉ ra ở ảnh thứ 3. **Sửa:** thêm class phụ `.why.col`
(flex-direction:column) và gắn vào đúng 5 chỗ bị ảnh hưởng trong `QuestionBody.tsx` (gợi ý Nói, gợi ý
Viết, bản dịch Đọc Part 2 ×2, "Thứ tự đúng" Đọc Part 2) — các chỗ `.why` khác (nội dung 1 dòng ngắn,
vd "Đáp án: X") giữ nguyên hàng ngang, không đổi.

**Yêu cầu đổi tên r1 (Đọc Part 1 · Hoàn thành câu):** ảnh thứ 2 cho thấy tên hiện "Bộ đề 1 – Bài 1",
"Bộ đề 1 – Bài 2"... lấy nguyên văn từ dữ liệu nguồn — số "Bài" lặp lại theo từng bộ (reset về 1 ở
"Bộ đề 2") trong khi huy hiệu tròn bên cạnh lại đếm liên tục 01→20, gây rối. Đã sửa `getTopicsRaw('r1')`
trong `data.ts`: đặt tên tuần tự "Bài 1".."Bài 20" khớp đúng huy hiệu, bỏ hẳn cách gọi "Bộ đề X – Bài
Y" không còn ý nghĩa với người dùng cuối (giống quy ước đã dùng cho Từ vựng v1-v4).

Đã kiểm lại bằng CDP đo số thật (không chỉ nhìn ảnh): `.dock` lấp đầy 100% bề rộng ở cả 2 trường hợp
lỗi (1 nút — màn Viết; 3 nút — màn Ngữ pháp) tại 1200px, không đổi hành vi ở 360px. `.why.col` xếp
dọc đúng, chữ không còn bị bóp. Tên "Bài N" r1 khớp huy hiệu 01-20. `tsc`+`build`+`check_data.py`
PASS (8034 id, không đổi dữ liệu nào). Chỉ sửa `styles.css` + `data.ts` + `QuestionBody.tsx`, không
đụng logic chọn đáp án/điều hướng/lưu tiến trình.

## Vòng 4 — lỗi cụ thể khác chủ dự án chỉ ra: câu Từ vựng Phần 3 bị tách 3 khối (2026-12-21)
Ảnh chụp: câu "1. The soil in this valley is incredibly ___, allowing for abundant crops each year."
(Từ vựng · Hoàn thành câu, v3) hiện thành 3 khối xếp chồng (chữ trước / ô chọn / chữ sau) thay vì 1
câu liền mạch. Nguyên nhân: select dùng CSS chung `select { width:100% }` nên luôn chiếm trọn 1 hàng,
đẩy phần chữ sau nó xuống dưới — dù JSX đã viết đúng ý định lồng chung 1 `<p>`.
**Sửa:** thêm class `blank-select` (chỉ áp dụng cho select của v3, không đụng v1/v2/v4) với
`display:inline-block; width:auto` để ô chọn chỉ rộng theo nội dung, chảy chung dòng với chữ trước/
sau như văn bản bình thường, tự xuống dòng tự nhiên khi câu dài thay vì luôn ngắt cứng. Đã kiểm lại
cả 5 câu mẫu ở 1920px/360px, sáng/tối, và cả trạng thái chấm đúng/sai (viền xanh/đỏ quanh select) —
đều hiển thị đúng 1 câu liền mạch. tsc+build+check_data PASS (8034 id, không đổi dữ liệu).

## Yêu cầu gốc (chủ dự án, 2026-12-21)
"Hiện tại toàn bộ website đang chưa cân đối kích thước các button, hiển thị bị lỗi." — yêu cầu xem
lại toàn bộ các button trên site và sửa cho cân đối. Chủ dự án không đính kèm ảnh chụp cụ thể lần
này (khác với lỗi Đợt 37 có ảnh) — nên nhiệm vụ này cần Codex **tự rà soát có hệ thống**, không chỉ
sửa 1 chỗ.

## Việc Claude Code đã làm trước khi giao task (để Codex không mất công làm lại)
- Đã tự sửa 1 lỗi nhỏ cụ thể chủ dự án nêu riêng (không thuộc phạm vi "button" mà là text hiển thị):
  `src/data.ts` hàm `getTopicsRaw` (~dòng 374-391, nhánh `t === 'l1'`) đổi tên nhóm chủ đề Nghe Part 1
  từ `"🔊 Có audio · Bộ N"` / `"Bộ câu hỏi N (chưa có audio)"` thành `"Bộ đề N"` / `"Bộ đề N (chưa có
  audio)"` — đã build + kiểm qua Chrome headless, hiển thị đúng. Đã commit, **chưa push**.
- Đã tự dựng server preview + Chrome headless (CDP) kiểm nhanh ~15 màn hình ở khung điện thoại
  430×932 và khung desktop 1440×900 (Trang chủ, danh sách Ngữ pháp, màn làm bài + xem lại Ngữ pháp,
  danh sách Viết/Nói, Thi thử, CEFR Level, danh sách Đọc + màn chọn phiên bản, danh sách Nghe + màn
  chọn phiên bản + màn làm bài có audio/transcript) — **không thấy button nào vỡ layout rõ ràng**
  trong mẫu đã xem. Riêng màn làm bài Nghe có thanh nút nổi (`.dock`, `position: sticky; bottom:
  74px`) che một phần câu hỏi phía dưới khi đang cuộn giữa chừng — nhưng đây có vẻ là **thiết kế cố
  ý** (thanh hành động luôn nổi phía trên footer trong lúc làm bài, giống các màn luyện tập khác),
  không chắc có phải là điều chủ dự án đang phàn nàn hay không.
- Vì mẫu kiểm tra của Claude Code còn hạn chế (chỉ ~15/hàng trăm màn hình thực tế, chỉ 2 độ rộng màn
  hình, không phải mọi trạng thái dữ liệu), **không thể kết luận đã hết lỗi** — cần Codex rà soát kỹ
  và có hệ thống hơn nhiều.

## Phạm vi cần rà soát

### 1. Đọc lại toàn bộ CSS liên quan tới button (file `src/styles.css`, 989 dòng)
Các class chính cần xem lại độ nhất quán (padding, min-height, font-size, border-radius, khoảng
cách) giữa các biến thể:
- `.btn`, `.btn.alt`, `.btn.danger`, `.btn.ghost` (dòng ~143-162)
- `.opt` (lựa chọn trắc nghiệm A/B/C/D..., dòng ~245-330) — đặc biệt khi có 6 lựa chọn (Từ vựng mỗi
  ngày) chữ dài hơn bình thường.
- `.dock` (thanh nút nổi cuối màn làm bài, dòng ~881-897) — kiểm tra `.dock .btn { padding: .6rem;
  font-size: .9rem }` có đủ chỗ cho text dài ở màn hình hẹp không.
- `.examRow` (thẻ chọn chế độ Thi thử, dòng ~948) — kiểm tra icon + text + nhãn phút có bị lệch khi
  tên chế độ dài hơn dự kiến không.
- `.tag`, `button.tag` — các nhãn nhỏ (ví dụ nhãn "Luyện tập"/"Thi thử" màu xanh ở đầu màn làm bài).
- `.skillTile` (6 thẻ kỹ năng ở trang chủ) và nút mũi tên tròn bên trong — kiểm tra ở nhiều độ rộng.
- Nút chọn phiên bản ("Phiên bản 1/2/3...") ở Đọc/Nghe khi có nhiều phiên bản (vd "Protect the
  environment" có 5 phiên bản) — danh sách dọc, kiểm tra khoảng cách đều.
- Nút "Cơ bản"/"Nâng cao" lồng trong thẻ chủ đề Ngữ pháp (pill nhỏ bên trong card, xem `TopicList.tsx`).
- Component Đọc Part 2 (kéo thả câu) — các ô thả/nút gỡ, đã từng có lịch sử sửa lỗi kéo thả (Đợt 19),
  kiểm tra lại xem kích thước ô/nút còn ổn không sau các lần đổi theme.

### 2. Kiểm tra ở NHIỀU độ rộng màn hình, không chỉ 430px
Claude Code mới test 430×932 (khung chuẩn CLAUDE.md) và 1440×900 (desktop). Cần kiểm thêm:
- **375×812** (iPhone SE/13 mini — màn hẹp hơn, hay lộ lỗi tràn chữ/button bị bóp).
- **360×800** (Android phổ biến, hẹp nhất thường gặp).
- **768×1024** (tablet/iPad, bố cục có thể chuyển sang dạng khác).
- Desktop rộng hơn (1920×1080) nếu còn thời gian.

### 3. Kiểm tra cả 2 theme (sáng/tối) — nút có thể bị lệch màu/viền ở theme tối do dùng
`color-mix`/biến CSS, từng có lịch sử lỗi tương tự (Đợt 21 ghi nhận lỗi "bóng ma" theme tối).

### 4. Cách kiểm tra đề nghị (đã dùng ở các task QC trước, có thể tái sử dụng)
```
npm run build && npm run preview -- --port <port>
# Dùng Chrome headless + CDP (Page.captureScreenshot) ở các độ rộng trên,
# đi qua từng loại màn hình: trang chủ, danh sách chủ đề, màn làm bài (MCQ/kéo thả/điền từ),
# màn xem lại đáp án, Thi thử, CEFR Level, Từ vựng mỗi ngày (quiz 6 đáp án + danh sách).
```
Nếu phát hiện lỗi cụ thể, chụp ảnh kèm trong báo cáo (đường dẫn file ảnh) để Claude Code đối chiếu
nhanh khi QC lại, thay vì chỉ mô tả bằng lời.

## Nguyên tắc khi sửa
- Sửa CSS/layout, không đổi logic nghiệp vụ (hành vi chọn đáp án, điều hướng, lưu tiến trình...).
- Giữ đúng hệ thống token màu/spacing đã có (biến `--brand`, `--soft`, `--line`...), không viết cứng
  màu/khoảng cách mới trừ khi thật sự cần (tham khảo quy tắc đã áp dụng ở Đợt 21 "hợp nhất màu
  thương hiệu").
- Không cần chạy `check:data` (không đổi dữ liệu), nhưng bắt buộc `npx tsc -b && npm run build` PASS.

## Kết quả cần báo lại
- Danh sách cụ thể các lỗi tìm thấy (màn hình nào, button nào, lỗi gì, độ rộng nào lộ lỗi) kèm ảnh
  chụp trước/sau khi sửa.
- Nếu rà soát kỹ mà không tìm thấy lỗi rõ ràng nào khác ngoài phần Claude Code đã nêu, báo lại rõ để
  xin chủ dự án chụp ảnh cụ thể hơn (màn hình nào, lúc nào) — tránh đoán mò sửa lung tung.
- Kết quả `tsc` + `build`.
- Không tự `git push`.
