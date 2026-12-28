# Đợt 50 — Gom nhóm Ngữ pháp thành 8 nhóm · 32 cụm (Kiến thức + Luyện tập dùng chung điều hướng)

Trạng thái: **Spec đã QC xong, sẵn sàng giao Codex triển khai.**

## 0. Nguồn gốc

Chủ dự án gửi file `Huong-dan-gom-nhom-ngu-phap.html` (tự soạn/biên tập, không phải do Claude Code
tạo ra) — một tài liệu đặc tả kỹ thuật đầy đủ, viết sẵn cho đội dev, đề xuất tổ chức lại mục **Ngữ
pháp** (108 bài Kiến thức + 4.551 câu Luyện tập hiện có) thành **8 nhóm · 32 cụm** dùng chung một
mục lục cho cả hai lối vào (Kiến thức và Luyện tập → Ngữ pháp), thay vì 11 "Phần" rời rạc như hiện
tại. Yêu cầu của chủ dự án: "xem và fix lại", sau đó "lên task gửi Codex".

File gốc (đã sửa 1 lỗi số liệu, xem mục 2) được lưu lại tại:
- `tasks/dot50/Huong-dan-gom-nhom-ngu-phap.html` — tài liệu đầy đủ, mở trực tiếp bằng trình duyệt để
  xem mẫu tương tác, bảng quy đổi, hướng dẫn triển khai 8 bước, và danh sách nghiệm thu.
- `tasks/dot50/grammarCatalog.proposed.json` — đúng nội dung JSON nhúng trong tài liệu (phần tử
  `<script type="application/json" id="grammar-catalog">`), tách sẵn ra file riêng cho tiện đọc/diff
  khi code, **không cần mở bằng trình duyệt**.

## 1. Tóm tắt đề xuất (đọc nhanh, không cần mở file HTML)

- **8 nhóm**: 01 Câu cơ bản & đại từ · 02 Danh từ & từ hạn định · 03 Các thì & thời gian · 04 Động từ
  & dạng động từ · 05 Miêu tả & so sánh · 06 Nối ý, giới từ & điều kiện · 07 Mệnh đề & biến đổi câu ·
  08 Từ loại & cụm từ. Mỗi nhóm chia 3–5 **cụm** (32 cụm tổng), mỗi cụm gom các bài Kiến thức liên
  quan (gắn nhãn `core`/`extension`/`reference`) + các dòng Luyện tập cùng chủ điểm.
- **Giữ nguyên 2 lối vào quen thuộc**: tab Kiến thức mở phần giải thích, tab Luyện tập → Ngữ pháp mở
  bài tập — cả hai dùng chung tên nhóm/cụm/thứ tự, chuyển qua lại không mất vị trí.
- **Không gộp vật lý các mảng đề** — Bộ 1/Bộ 2 cùng mức vẫn là 2 bộ câu hỏi độc lập, chỉ gom chung
  *hiển thị* dưới 1 dòng luyện có thể chọn bộ.
- **Giữ "Học theo lộ trình"** (11 Phần + 3 chặng + Tra cứu hiện tại) làm lựa chọn thay thế, không xóa.
- Lọc theo cấp độ (Tất cả/A1-A2/B1/B2) **chỉ áp dụng cho Kiến thức**, không suy ra độ khó Luyện tập.
- Responsive: điện thoại <760px 1 cột (chạm nhóm mở cụm, đóng nhóm trước đó); iPad 760–1099px có thể
  2 cột nếu đủ chỗ; ≥1100px danh mục trái 260–300px + nội dung phải.

Đọc đầy đủ chi tiết, ví dụ UI, và 6 trường hợp cần biên tập thủ công (Have/have got, Mạo từ/Lượng từ,
Các thì, Giới từ, Câu điều kiện, Cụm động từ, bẫy trùng mã) ở mục "02 / Quy tắc nội dung" trong file
HTML — không chép lại ở đây vì khá dài và có ví dụ tương tác.

## 2. QC của Claude Code — đối chiếu toàn bộ số liệu tài liệu tự khai với dữ liệu thật

Đã viết script đối chiếu trực tiếp `grammarCatalog.proposed.json` với `public/data/grammar_theory.json`
và `public/data/grammar.json` (không chỉ tin số liệu tài liệu tự ghi):

| Hạng mục | Tài liệu khai | Đối chiếu thực tế | Kết quả |
|---|---:|---|---|
| 108 bài lý thuyết (`lessons[].id`) | 108 | 108/108, không thiếu/thừa/trùng id | ✅ |
| 799 thẻ nội dung (`usages`) | 799 | tổng `usages` thật trong `grammar_theory.json` = 799 | ✅ |
| 79 tên chủ đề cũ (`legacyCats`) | 79 | số tên `cat` duy nhất (gộp CB+NC) trong `grammar.json` = 79 | ✅ |
| 107 bộ câu luyện (`banks`, theo cặp cat+mức) | 107 | 107/107 bộ, phủ đủ, không bộ nào bị bỏ sót, không trùng id bank | ✅ |
| 4.551 câu luyện | 4.551 | tổng `count` của 107 bank = 4.551 | ✅ (106/107 bank khớp số đếm thật — xem lỗi đã sửa) |
| 8 nhóm, 32 cụm, 63 dòng luyện | 8/32/63 | đếm trực tiếp trong JSON = đúng 8/32/63 | ✅ |
| 28 bí danh tên cũ (`legacyAliases`) giải quyết 31/119 liên kết lỗi | 31 lỗi, 28 bí danh | **Mô phỏng đúng thuật toán `getTopicsRaw('g')` thật** trong `src/data.ts` (không đoán): xác nhận hiện tại đúng 31/119 lượt `relatedTopic`/`moreTopics` đang trỏ sai tên, và 28 bí danh đề xuất sửa được **toàn bộ** 31 lượt này, 0 liên kết còn treo sau khi áp dụng | ✅ |

**1 lỗi số liệu đã phát hiện và sửa trực tiếp trong file `.html` trước khi lưu vào `tasks/dot50/`:**
bank `p099` ("Nâng cao · Trật tự tính từ") tài liệu ghi **70 câu**, nhưng đếm thật trong `grammar.json`
(gộp cả 5 "Bộ" con của chủ đề này) là **71 câu**. Đã sửa cả 2 chỗ (dòng minh họa bảng mẫu và JSON cấu
hình `"count":70` → `71`). `grammarCatalog.proposed.json` trong `tasks/dot50/` đã là bản **đã sửa**.

Kết luận QC: tài liệu rất chính xác (sai lệch đúng 1 câu trong 4.551 câu, tức 1/107 bộ), các cơ chế
cốt lõi (phủ đủ bài/bộ, giải quyết đúng liên kết lỗi hiện tại) đã được xác minh bằng cách mô phỏng
đúng code `getTopicsRaw`/`getTopics` thật, không phải chỉ đọc mô tả. Đủ tin cậy để triển khai theo
đúng 8 bước ở mục "04 / Hướng dẫn triển khai" của file HTML.

## 3. Việc cần Codex làm

Làm theo đúng 8 bước đã có sẵn trong file HTML, mục "04 / Hướng dẫn triển khai" (tóm tắt, đọc file
để có chi tiết và đoạn mã mẫu):

1. Tạo `src/grammarCatalog.ts` đọc cấu hình từ `grammarCatalog.proposed.json` (đặt vào
   `src/grammarCatalog.json` hoặc sinh ở bước build) — chỉ là bảng chỉ mục, nội dung bài/câu hỏi vẫn
   đọc từ `grammar_theory.json`/`grammar.json` như cũ.
2. Dùng chung danh mục mới trong `GrammarTheory.tsx` và nhánh `part === 'g'` của `TopicList.tsx`,
   giữ `ROADMAP` cho "Học theo lộ trình".
3. Đồng bộ số đếm 8 nhóm/32 cụm ở `Dashboard.tsx` lấy từ catalog, không sửa tay `part_counts.json`.
4. `App.tsx`: cập nhật `openTheoryPractice` giải cả tên mới lẫn 28 tên cũ qua `legacyAliases`.
5. Đồng bộ Bài trước/Bài tiếp theo/`getNextTopic` theo đúng danh sách và bộ lọc đang hiển thị.
6. Giữ tương thích `aptis_v2`, `aptis_active_v1`, `nav.topicN` và mọi khóa lưu trữ cũ — **không đổi
   id dữ liệu hay khóa localStorage** (đúng quy tắc trong `CLAUDE.md`).
7. Tách "Luyện trộn toàn bộ" và "Trộn trong cụm" (theo mã cụm + mức).
8. Tải danh mục trước, trì hoãn tải `grammar.json` tới khi vào tab Luyện tập.

Danh sách nghiệm thu đầy đủ (bảng kiểm thử tay + lệnh tự động) nằm ở mục "06 / Nghiệm thu" trong file
HTML — bao gồm `node --test tests/grammar-catalog.test.mjs` (file test mới cần thêm) cùng các lệnh
hiện có `npm run test:regression`, `npm run test:vstep`, `npm run check:counts`, `npm run build`.

**Lưu ý về phạm vi** (ghi rõ trong tài liệu gốc): đây là đề xuất **điều hướng và rút gọn hiển thị**,
không đổi kho đề, đáp án, cách chấm hay cấu trúc đề thi. Nội dung "Nhớ nhanh" mẫu trong tài liệu là
bản nháp minh họa, cần biên tập/duyệt riêng trước khi đưa vào thật — không chép nguyên văn vào code.

## 4. Việc Claude Code (BA/QC) sẽ làm sau khi Codex code xong

Theo đúng quy trình đang áp dụng ở các đợt trước: đọc diff thật (không chỉ tin báo cáo), chạy lại
`check_data.py`/`tsc`/`build`/`test:regression`/`test:vstep`/`check:counts`, tự kiểm bằng Chrome thật
(khổ điện thoại 360/390/430px, iPad, desktop) theo đúng kịch bản ở mục "05 / Tương tác & thiết bị" và
"06 / Nghiệm thu" của tài liệu, trước khi báo cáo chủ dự án và deploy.
