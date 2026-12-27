# Đợt 47 — Tổng hợp 3 sách ngữ pháp vào kho bài tập + mục Lý thuyết ngữ pháp cơ bản

Trạng thái: **Đang làm — Track 2 đã code xong, Claude Code (BA/QC) đã rà lại độc lập, phát hiện 1 lỗi
chặn deploy (header tràn ngang ở 430px) + 1 điểm nên sửa (import file nháp từ `tasks/`), đang chờ
Codex sửa. Track 1 (Claude Code) tiếp tục soạn nội dung song song.**

## 0. Quyết định của chủ dự án (2026-12-26)

1. Mục "Lý thuyết ngữ pháp cơ bản" **dùng chung cho cả Aptis và VSTEP** (không tách riêng).
2. VSTEP **không** thêm mục Ngữ pháp/trắc nghiệm riêng ở đợt này — để task sau nếu cần.
3. Xử lý **cả 3 nguồn song song** (không làm tuần tự theo độ nhẹ/nặng).
4. **Không làm UI "nhận diện và sửa lỗi"** (nhập lại câu đã sửa) — chủ dự án chốt: dạng bài nào
   không khớp định dạng đề thi Aptis/VSTEP thật thì bỏ, không đưa vào app. Phần "Luyện tập chọn đáp
   án" (mục 3 trong mỗi bài sách) vẫn giữ vì đúng dạng trắc nghiệm đã có; mục 4 "Nhận diện và sửa
   lỗi" + mục 5 "Ứng dụng thực tế" (tự nói/viết) của sách **không đưa vào app**, chỉ lấy phần lý
   thuyết (mục 1-2: quy tắc + ví dụ) và phần luyện tập trắc nghiệm (mục 3) nếu có đáp án rõ ràng.

## Bối cảnh

Chủ dự án gửi 3 file trong `Source de thi/` và yêu cầu: (1) tổng hợp bài tập từ 3 cuốn, ghép vào
nội dung phù hợp hiện có trên web, chia hợp lý cho cả Aptis và VSTEP; (2) thiết kế thêm 1 phần học
lý thuyết ngữ pháp căn bản, có thể dựa vào các sách này.

Theo vai trò hiện tại (BA/QC, không tự code trực tiếp — xem quy ước dự án), Claude Code khảo sát
nguồn + hiện trạng app, viết đặc tả này để Codex triển khai; Claude Code QC độc lập sau khi code xong.

## 1. Khảo sát 3 nguồn

| File | Số trang | Tình trạng trích xuất | Cấp độ | Đặc điểm |
|---|---:|---|---|---|
| `ngu-phap-giao-tiep.pdf` ("Ngữ pháp giao tiếp, trình độ A1–A2") | 418 | **Text sạch**, `pdftotext` đọc trực tiếp được, không cần OCR | A1–A2 | 41 bài, chia 7 phần lớn (Nền tảng cơ bản, Danh từ/sở hữu, Các thì cơ bản, Khả năng/yêu cầu/lời khuyên, Tính từ-trạng từ-so sánh, Giới từ, Liên từ/câu điều kiện). Mỗi bài có: bảng công thức + ví dụ, hội thoại tình huống, bài luyện chọn đáp án, bài nhận diện-sửa lỗi, bài ứng dụng thực tế, đáp án+bài mẫu ở cuối sách (tr.343+). **Rất phù hợp làm phần Lý thuyết cơ bản mới** vì đã có sẵn cấu trúc "quy tắc → ví dụ → luyện tập" đúng ý chủ dự án. |
| `English Grammar In Use - Vietnamese.pdf` | 340 | **Lỗi font**: PDF nhúng font tùy biến, `pdftotext` ra chữ Việt bị mã hóa sai (vd "XÃt tÉnh huêng" thay vì "Xét tình huống"). Cần OCR lại (dự án đã có sẵn `.ocr-venv` ở thư mục gốc từ việc xử lý tài liệu trước) hoặc thử công cụ remap font khác trước khi OCR toàn bộ 340 trang. | A2–B1 (bản dịch cuốn English Grammar in Use kinh điển) | Định dạng theo unit (vd "Unit 1. Present Continuous"): giải thích quy tắc song ngữ Anh-Việt + bài tập. Dùng để **bổ sung bài tập/giải thích cho các chủ đề "Cơ bản" đã có** trong `grammar.json` (cùng chủ đề như Hiện tại tiếp diễn, Quá khứ đơn... đã tồn tại). |
| `Destination B2 Grammar and Vocabulary with Answer key.pdf` | 258 | **Chỉ có ảnh quét** (`ScanKromsator`, không có lớp text) — bắt buộc OCR toàn bộ. | B2 (có kèm đáp án) | Sách luyện thi B2 chuẩn, có đáp án sẵn. Dùng để **bổ sung bài tập cho nhóm "Nâng cao"** (`grammar.json` đã có cấu trúc "Nâng cao · <điểm ngữ pháp> · Bộ N") — đúng tầm khó, lại có sẵn đáp án nên giảm rủi ro bịa khóa. |

Kết luận khảo sát: không cuốn nào trích xuất được ngay 100% tự động; `ngu-phap-giao-tiep.pdf` nhẹ
nhất (chỉ cần dọn lại câu chữ), 2 cuốn còn lại cần OCR (258 trang ảnh quét + 340 trang lỗi font).
Đây là khối lượng việc lớn, nên làm theo lô, không làm 1 lần toàn bộ 3 sách.

## 2. Hiện trạng app liên quan

- `public/data/grammar.json`: 3.822 câu, field `t,q,o,a,e,id,source,status`. `t` (chủ đề) đã tự chia
  2 khu hiển thị "Cơ bản"/"Nâng cao" (tiền tố `Nâng cao · `) từ Đợt 28. Đây **chỉ là bài tập trắc
  nghiệm + lời giải**, **không có phần lý thuyết/quy tắc** đứng trước — đúng khoảng trống chủ dự án
  muốn lấp bằng sách `ngu-phap-giao-tiep.pdf`.
- VSTEP (`src/vstep/`, `public/data/vstep/`): khảo sát `tools/vstep/content/` (banks.py, test1-3.py)
  cho thấy VSTEP tổ chức theo **đề thi đầy đủ theo kỹ năng** (giống cấu trúc bài thi VSTEP thật —
  không có phần "Ngữ pháp" tách riêng như Aptis). VSTEP **hiện không có mục Ngữ pháp/lý thuyết nào**.
  → Việc "chia phù hợp cho cả Aptis và VSTEP" cần quyết định ở mục 4 bên dưới, vì cấu trúc 2 app khác
  nhau, không thể chỉ copy y hệt cách làm của Aptis sang VSTEP.
- 2 app đã tách biệt hoàn toàn từ Đợt 46 (namespace localStorage, entry Vite, nav riêng), nhưng dùng
  chung 1 trang web (`./` ↔ `./vstep/`), có cụm toggle chuyển qua lại — nên 1 mục "Lý thuyết ngữ pháp
  cơ bản" có thể thiết kế dùng chung cho cả 2 bên nếu PM muốn (ngữ pháp A1-B1 không đặc thù theo
  Aptis/VSTEP).

## 3. Đề xuất triển khai (2 phần độc lập)

### Phần A — Mục mới "Lý thuyết ngữ pháp cơ bản" (từ `ngu-phap-giao-tiep.pdf`)

- Thêm 1 mục mới trong điều hướng (đề xuất đặt cạnh "Ngữ pháp" trong màn Kỹ năng, không gộp chung để
  khỏi phá luồng luyện tập trắc nghiệm đang có), ví dụ "Lý thuyết ngữ pháp" hoặc "Ngữ pháp từ A-Z".
- Nội dung: 41 bài theo đúng cấu trúc sách — mỗi bài 1 trang gồm: tên bài + bảng công thức/ví dụ +
  2-4 "cách dùng" con (vd bài 1 "Đại từ chủ ngữ" có 1.1 "Nói ai/cái gì..."). Có thể làm dạng đọc tĩnh
  (không cần chấm điểm) kèm nút "Luyện tập chủ đề này" dẫn sang chủ đề tương ứng đã có trong
  `grammar.json` nếu tên khớp (vd bài "Hiện tại đơn" → chủ đề "Thì hiện tại đơn" đã có 1 số câu).
- **Đã chốt (mục 0.4)**: chỉ lấy phần lý thuyết (quy tắc + ví dụ, mục 1-2 mỗi bài) và bài luyện trắc
  nghiệm có đáp án rõ (mục 3) để nạp vào `grammar.json`/`grammar_theory.json`. Mục 4 "Nhận diện và
  sửa lỗi" (viết lại câu) và mục 5 "Ứng dụng thực tế" (tự nói/viết, không có đáp án đóng) **bỏ qua**,
  không đưa vào app vì không khớp định dạng trắc nghiệm của đề thi Aptis/VSTEP thật.
- **Đã chốt (mục 0.1)**: dùng chung cho cả Aptis và VSTEP.

### Phần B — Bổ sung bài tập cho kho hiện có

- `English Grammar In Use - Vietnamese.pdf` (sau khi xử lý lỗi font/OCR): trích câu hỏi + đáp án theo
  từng Unit, map vào đúng chủ đề "Cơ bản" đã tồn tại trong `grammar.json` theo tên chủ đề trùng khớp
  (vd Unit thì hiện tại tiếp diễn → "Thì hiện tại tiếp diễn"). Gắn `source` riêng (vd `"egu"`) để
  truy vết, theo đúng quy ước giải thích 3 đoạn đã chuẩn hóa ở CLAUDE.md.
- `Destination B2...` (sau OCR): trích câu hỏi + đáp án có sẵn trong Answer Key, thêm vào nhóm
  "Nâng cao · <điểm ngữ pháp> · Bộ N" tương ứng, hoặc tạo "Bộ" mới nếu chủ đề chưa có nhóm Nâng cao.
  Gắn `source: "destination_b2"`.
- **Đã chốt (mục 0.2)**: không thêm mục Ngữ pháp rời cho VSTEP ở đợt này — 2 nguồn B này chỉ bổ sung
  vào `grammar.json` (Aptis). Để task riêng sau nếu chủ dự án muốn VSTEP có mục Ngữ pháp.

## 4. Đã chốt (xem mục 0) — không còn câu hỏi mở

## 5. Phân việc Claude Code ⇄ Codex (task nặng, chia song song)

Chủ dự án yêu cầu chia việc để cả 2 cùng làm thay vì dồn hết cho 1 bên. Nguyên tắc chia: **Claude
Code làm phần trích xuất/biên soạn nội dung** (đọc PDF, OCR, dịch cấu trúc sách thành JSON, soạn câu
hỏi theo đúng chuẩn giải thích 3 đoạn) vì đây là việc tốn thời gian đọc/đối chiếu nguồn, không phải
sửa logic app; **Codex làm phần code/UI** (màn hình mới, route, component, kiểu câu hỏi mới nếu có).
Làm vậy 2 bên không giẫm lên nhau: Codex không cần chờ nội dung xong mới bắt đầu dựng khung UI với
dữ liệu mẫu/giả, Claude Code không cần đụng vào `src/`.

### Track 1 — Claude Code (nội dung/dữ liệu, có thể bắt đầu ngay)

1. **Bóc tách `ngu-phap-giao-tiep.pdf`** (41 bài) thành 1 file JSON mới, ví dụ
   `public/data/grammar_theory.json`, cấu trúc đề xuất mỗi bài: `{id, title, part, rules:[{usage, note,
   examples:[{en, vi}]}], relatedTopic}` — `relatedTopic` là tên chủ đề khớp trong `grammar.json` (vd
   "Thì hiện tại đơn") để Codex biết link luyện tập ở đâu. Không cần chờ Codex xong UI.
2. **OCR `Destination B2...`** (258 trang ảnh quét) bằng `.ocr-venv` sẵn có ở thư mục gốc `ENGLIST
   APTIS/`, trích câu hỏi + đáp án theo Answer Key, soạn thành câu hỏi mới cho `grammar.json`
   (field chuẩn `t,q,o,a,e,id,source:"destination_b2"`), map vào đúng nhóm "Nâng cao · ... · Bộ N"
   hiện có hoặc tạo "Bộ" mới nếu chủ đề chưa có nhóm Nâng cao tương ứng.
3. **Sửa lỗi font + trích `English Grammar In Use - Vietnamese.pdf`** (340 trang, thử remap font
   trước khi OCR toàn bộ để đỡ tốn thời gian), soạn câu hỏi bổ sung cho các chủ đề "Cơ bản" đã có,
   `source:"egu"`.
4. Sau khi có dữ liệu mới: chạy `python3 tools/check_data.py` (không phá `check_data.py` hiện có, có
   thể cần thêm field mới vào schema kiểm tra nếu thêm file `grammar_theory.json`), báo cáo số lượng
   câu/bài thêm được, kèm vài ví dụ để chủ dự án duyệt nội dung chuyên môn trước khi deploy — đúng quy
   trình đã áp dụng ở các đợt nội dung trước (Đợt 30, 34, 36).
5. Việc soạn nội dung **làm theo lô nhỏ** (vd mỗi lô 1 phần của sách), báo cáo giữa chừng — không dồn
   hết 1210+ câu rồi mới báo như một số đợt trước từng bị chậm phát hiện lỗi.

### Track 2 — Codex (code/UI, có thể dựng khung song song bằng dữ liệu mẫu)

1. Dựng màn hình mới "Lý thuyết ngữ pháp cơ bản": đọc `grammar_theory.json` (Claude Code cung cấp,
   có thể dùng 2-3 bài mẫu trước để dựng UI trong lúc Claude Code soạn tiếp phần còn lại), hiển thị
   bảng công thức + ví dụ + nút "Luyện tập chủ đề này" (dùng `relatedTopic` để trỏ sang
   `startTopicSession` chủ đề tương ứng trong Ngữ pháp hiện có).
2. Thêm mục điều hướng mới ở màn Kỹ năng (vị trí cạnh "Ngữ pháp", không gộp chung — xem mục 3 Phần A).
3. Không cần thiết kế kiểu câu hỏi "sửa lỗi" mới, không cần mục Ngữ pháp riêng cho VSTEP (đã chốt bỏ
   ở mục 0.2/0.4) — tập trung làm đúng 2 việc ở bước 1-2 trên.
4. Sau khi Claude Code có đủ dữ liệu `grammar.json`/`grammar_theory.json` thật, Codex thay dữ liệu mẫu
   bằng dữ liệu thật, chạy `npm run build` + `npm run test:regression`.

### Điểm đồng bộ giữa 2 track

- Claude Code chốt **schema** của `grammar_theory.json` trước (bước 1 Track 1) và báo cho chủ dự án/
  Codex biết ngay để Codex không phải đoán hình dạng dữ liệu.
- Cả 2 bên đều không tự bịa nội dung thiếu — OCR không rõ thì để trống, ghi chú lại cho chủ dự án,
  giống quy ước `CLAUDE.md`/`AGENTS.md` hiện có.
- Claude Code (BA/QC) vẫn làm vai trò rà lại độc lập phần Codex code sau khi xong, như các đợt trước.

## 6. Phần C — Tái cấu trúc điều hướng (phát sinh khi bàn vị trí đặt mục mới)

Khi hỏi chủ dự án nên đặt mục "Lý thuyết" ở đâu (ảnh chụp `ExamSwitch` "Aptis | VSTEP" khiến chủ dự
án tưởng định thêm nút ở đó — Claude Code đã xác nhận lại bằng code: đó là nút **chuyển cả app sang
VSTEP**, không phải chỗ điều hướng tính năng), chủ dự án chốt luôn 1 đợt đổi điều hướng rộng hơn.
**Đã chốt, viết thẳng thành yêu cầu cho Codex:**

### C.1 — Đổi tên/thêm tab chính, 2 bên dùng chung cấu trúc 4 tab

| | Tab 1 (mới) | Tab 2 | Tab 3 | Tab 4 |
|---|---|---|---|---|
| **Aptis** (hiện: Kỹ năng·Thi thử·CEFR Level) | **Kiến thức** (lý thuyết — mục mới Phần A/B ở trên) | **Luyện tập** (đổi tên từ "Kỹ năng", giữ nguyên lưới 6 ô Đọc/Nghe/Viết/Nói/Ngữ pháp/Từ vựng) | Thi Thử (giữ nguyên) | CEFR Level (giữ nguyên tên) |
| **VSTEP** (hiện: Trang chủ·Thi thử·Kết quả·Hướng dẫn) | **Kiến thức** | **Luyện tập** (đổi tên/vai trò từ "Trang chủ") | Thi Thử (giữ nguyên) | **Bậc** (đổi tên từ "Kết quả") |

- VSTEP còn đúng 4 tab như Aptis: tab "Hướng dẫn" cũ **không giữ riêng** — nội dung hướng dẫn dời vào
  **trong màn "Bậc"**, theo đúng cách Aptis đã làm ở Đợt 45 (bảng mốc điểm CEFR + ghi chú Core nằm
  ngay trong màn "CEFR Level", không tách tab riêng) — tức áp dụng lại đúng pattern đã có, không phải
  thiết kế mới.
- Chủ dự án yêu cầu thêm: **rà lại và cân bằng layout VSTEP cho đồng đều với Aptis** (nhận xét chung
  là đang lệch) — Codex cần so sánh trực tiếp 2 bên (khoảng cách, cỡ chữ, bo góc, màu...) và sửa cho
  khớp, không chỉ riêng việc đổi tên tab.

### C.2 — Đổi nút chuyển hệ thi "Aptis | VSTEP" thành 1 nút dropdown, dời vị trí trong header

- Hiện `ExamSwitch` (`src/components/Navigation.tsx`) là 2 nút liền "Aptis"/"VSTEP". Đổi thành **1 nút
  dropdown** (vd "Aptis ▾") mở ra danh sách hệ thi để chọn — thiết kế để **dễ thêm hệ thi mới sau này**
  (IELTS, TOEIC...) chỉ bằng cách thêm 1 dòng vào danh sách, không phải thêm nút cứng mỗi lần.
- Thứ tự mới trong header (trái → phải), theo đúng yêu cầu chủ dự án **"Logo - Menu - Aptis - Setting"**:
  **Logo** (`AppBrand`) → **Menu** (`main-nav`, tức 4 tab Kiến thức/Luyện tập/Thi Thử/CEFR Level hoặc
  Bậc) → **dropdown hệ thi** (`ExamSwitch` mới) → **Setting** (`headerUtils`: Aa cỡ chữ + nút sáng/tối).
  So với hiện tại (Logo → ExamSwitch → main-nav → headerUtils), là **đổi chỗ `ExamSwitch` ra sau
  `main-nav`**, không đổi `headerUtils`.
- Lưu ý mobile 390-430px: hàng header hiện đã khá chật (xem lịch sử dot12/dot27 từng phải nới
  breakpoint) — Codex cần tự kiểm lại responsive sau khi đổi thứ tự + đổi 2 nút thành 1 dropdown (nên
  nhẹ hơn vì gọn lại 1 nút), test cả khi tên hệ thi dài hơn (dự phòng "IELTS"/"TOEIC" sau này).

## Tiến độ Track 1 (Claude Code)

- **Lô mẫu (2026-12-26)**: đã bóc tách xong Bài 1 "Đại từ chủ ngữ" làm mẫu để chủ dự án/Codex duyệt
  trước khi làm tiếp 40 bài còn lại:
  - `tasks/dot47/schema_grammar_theory.md` — schema đề xuất cho `grammar_theory.json` (lý thuyết).
  - `tasks/dot47/grammar_theory_sample.json` — Bài 1 đầy đủ (bảng công thức + ví dụ + ghi chú).
  - `tasks/dot47/grammar_sample_additions.json` — 7 câu luyện tập của Bài 1 (3 câu mục "Luyện tập" +
    4 câu "Luyện tập tổng hợp"), đúng field `t,q,o,a,e,id,source,status` như `grammar.json`, nhưng
    **status "draft"** — chưa merge vào `public/data/grammar.json` thật, chờ duyệt nội dung trước.
  - Chủ đề "Đại từ chủ ngữ" là chủ đề **hoàn toàn mới**, app hiện chưa có (đối chiếu 207 chủ đề hiện
    tại không trùng tên) — nếu duyệt mẫu này, 40 bài còn lại nhiều khả năng cũng tạo thêm nhiều chủ
    đề Cơ bản mới tương tự (Đại từ tân ngữ, Tính từ sở hữu, This/that...) chứ không chỉ gộp vào chủ
    đề đã có.
  - Bỏ hẳn mục 4 "Nhận diện và sửa lỗi" + mục 5 "Ứng dụng thực tế" của sách theo quyết định mục 0.4.
- Việc còn lại Track 1: làm tiếp 40 bài còn lại theo đúng mẫu này (theo lô, báo cáo giữa chừng), song
  song OCR 2 cuốn còn lại (`Destination B2`, `English Grammar In Use`).
- **Lô 2 (2026-12-27)**: thêm xong Bài 2 "Đại từ tân ngữ" (2 cách dùng 2.1/2.2 + 11 câu luyện tập) vào
  cùng 2 file nháp trên. **Phát hiện kỹ thuật quan trọng**: `pdftotext` mặc định (không cờ `-layout`)
  làm xáo trộn thứ tự các lựa chọn trắc nghiệm vì sách trình bày dạng bảng/cột (các đáp án nằm cạnh
  nhau theo chiều ngang trong PDF, trích thường sẽ đọc sai thứ tự, có thể gán nhầm đáp án) — **bắt
  buộc dùng `pdftotext -layout`** cho toàn bộ phần còn lại của cả 3 sách để tránh bịa/gán sai đáp án.
  Bài 1 đã được soát lại bằng `-layout` và xác nhận đúng 100% so với bản đã gửi trước đó, không cần
  sửa gì.
- **Lô 3 (2026-12-27)**: thêm xong Bài 3 "Tính từ sở hữu", Bài 4 "To be", Bài 5
  "This/that/these/those", Bài 6 "Danh từ số ít", Bài 7 "Danh từ số nhiều", Bài 8 "Danh từ không đếm
  được", Bài 9 "Have/has · Have got/has got" vào cùng 2 file nháp. Tổng cộng sau lô này: **9/41 bài**
  (`gt_01`–`gt_09`), **121 câu luyện tập** (`ngpgt_0001`–`ngpgt_0121`), đã chạy kiểm tra Python xác
  nhận id duy nhất + chỉ số đáp án hợp lệ sau mỗi lần thêm. Mọi câu đều đối chiếu với mục "Đáp án và
  bài mẫu" ở cuối sách (từ dòng ~11709 của bản trích `-layout` toàn bộ) trước khi ghi — không câu nào
  phải tự suy luận đáp án ngoài đối chiếu khóa đáp án gốc. 2 chủ đề mới nữa phát sinh thêm ngoài Bài
  1-2: "Tính từ sở hữu", "This/that/these/those", "Danh từ số ít", "Danh từ số nhiều", "Danh từ không
  đếm được", "Have/has · Have got/has got" — đều là chủ đề Cơ bản hoàn toàn mới, chưa trùng tên với
  207 chủ đề hiện có trong `grammar.json`.
- **Lô 4 (2026-12-27)**: thêm xong Bài 10 "There is/There are" (3 cách dùng, 18 câu luyện tập). Cộng
  dồn: **10/41 bài** (`gt_01`–`gt_10`), **139 câu luyện tập** (`ngpgt_0001`–`ngpgt_0139`) — tròn 1/4
  sách `ngu-phap-giao-tiep.pdf`. Vẫn giữ nguyên quy trình: trích `-layout`, đối chiếu từng câu với mục
  "Đáp án và bài mẫu" cuối sách, kiểm tra Python sau mỗi lô.
- **Lô 5 (2026-12-27, phiên tiếp nối)**: tiếp tục từ Bài 11 "Some/any" đã có sẵn trong 2 file nháp
  (`gt_11`, 20 câu luyện tập), thêm xong Bài 12 "Much/many" (2 cách dùng, 14 câu luyện tập), Bài 13
  "A few/a little" (2 cách dùng, 11 câu luyện tập), Bài 14 "A lot of" (1 cách dùng, 13 câu luyện tập).
  Cộng dồn sau lô này: **14/41 bài** (`gt_01`–`gt_14`), **197 câu luyện tập**
  (`ngpgt_0001`–`ngpgt_0197`). Quy trình: trích toàn bộ sách 1 lần bằng `pdftotext -layout` (không giới
  hạn trang) vào `/tmp/ngpgt_continue/full_layout.txt`, xác định trang theo mục lục (số trang PDF =
  số trang in trong sách, đã kiểm chứng qua đếm form-feed), trích riêng trang 97–116 cho Bài 12–14,
  đối chiếu từng câu với mục "Đáp án và bài mẫu" (khoảng dòng 12390–12550 của bản trích đầy đủ) trước
  khi ghi. Kiểm tra Python (id duy nhất + chỉ số đáp án hợp lệ) PASS sau khi thêm. Cả 3 bài đều là
  chủ đề Cơ bản hoàn toàn mới ("Much/many", "A few/a little", "A lot of"), chưa trùng tên với chủ đề
  nào hiện có trong `grammar.json` → `relatedTopic: null`. Còn 27 bài của `ngu-phap-giao-tiep.pdf`
  (Bài 15–41), chưa bắt đầu OCR `Destination B2` và `English Grammar In Use`.

### Nhánh Bài 28-41 của `ngu-phap-giao-tiep.pdf` (Claude Code, agent riêng chạy song song, 2026-12-27)

- Nhận việc soạn tiếp **Bài 28 đến Bài 41** (bài cuối) của `ngu-phap-giao-tiep.pdf`, song song với agent
  khác đang làm Bài 15-27 của cùng cuốn — không đụng 2 file nháp chính của agent đó, tạo 2 file mới
  riêng: `tasks/dot47/ngpgt_partB_theory.json` và `tasks/dot47/ngpgt_partB_practice.json`.
- Trích `pdftotext -layout` toàn bộ sách vào `/tmp/ngpgt_partB/full_layout.txt`, xác định đúng trang
  theo mục lục: Bài 28-32 thuộc "Phần 5: Tính từ, trạng từ và so sánh" (So sánh hơn, So sánh nhất, So
  sánh ngang bằng, Too, Enough/not enough), Bài 33-35 thuộc "Phần 6: Giới từ" (Giới từ chỉ thời
  gian/vị trí/hướng chuyển động), Bài 36-41 thuộc "Phần 7: Liên từ phổ biến và câu điều kiện" (And,
  But, Because, So, Câu điều kiện loại 0, Câu điều kiện loại 1) — hết Bài 41 là hết toàn bộ sách 41
  bài. Đối chiếu từng câu luyện tập với mục "Đáp án và bài mẫu" cuối sách (tr.343+) trước khi ghi.
- Theo đúng quyết định mục 0.4: chỉ lấy lý thuyết (mục 1-2 mỗi bài) và luyện tập trắc nghiệm (mục 3 +
  "Luyện tập tổng hợp" cuối bài), bỏ mục 4 "Nhận diện và sửa lỗi" + mục 5 "Ứng dụng thực tế".
- Kết quả: **14/14 bài lý thuyết** (`gt_28`–`gt_41`) và **179 câu luyện tập**
  (`ngpgtB_0001`–`ngpgtB_0179`, `source: "ngpgt"`, `status: "draft"`). Vậy là `ngu-phap-giao-tiep.pdf`
  đã được bóc tách lý thuyết đầy đủ **41/41 bài** nếu gộp với tiến độ Bài 1-27 của 2 agent kia (cần
  chủ dự án/Claude Code gộp 3 file nháp theory + 3 file nháp practice của cuốn này thành 1 file chính
  thức trước khi đưa cho Codex merge vào `public/data/`).
- `relatedTopic`/`t` khớp đúng 5 chủ đề có sẵn trong `grammar.json`: "So sánh hơn" (Bài 28), "So sánh
  nhất" (Bài 29), "Giới từ" (gộp Bài 33-35 "Giới từ chỉ thời gian/vị trí/hướng chuyển động"), "Từ
  nối/Liên từ" (gộp Bài 36-39 "And/But/Because/So"), "Câu điều kiện" (gộp Bài 40-41 "Câu điều kiện
  loại 0/1"). 3 bài hoàn toàn mới chưa có chủ đề tương ứng: "So sánh ngang bằng" (Bài 30), "Too" (Bài
  31), "Enough/not enough" (Bài 32) → `relatedTopic: null`.
- Đã chạy kiểm tra Python: id duy nhất trong file, 0 ≤ `a` < độ dài `o`, đủ 4 lựa chọn mỗi câu, cấu
  trúc JSON lý thuyết đúng `schema_grammar_theory.md`, không còn chữ A/B/C/D trong lời giải `e`. Đối
  chiếu ngẫu nhiên nhiều câu với đáp án gốc — khớp 100%.

### Nhánh `English Grammar In Use - Vietnamese.pdf` (Claude Code, agent riêng chạy song song, 2026-12-27)

- Kiểm tra lại `pdfinfo`/`pdftotext` theo đúng lưu ý giao việc: `pdfinfo` báo lỗi "Syntax Error: Can't
  get Fields array" (vô hại). `pdftotext -layout` cho toàn bộ 340 trang **đọc được tiếng Anh sạch
  100%**, chỉ phần dịch tiếng Việt chèn song song bị lỗi font như đã ghi nhận trước — không cần OCR
  vì chỉ cần phần tiếng Anh (ví dụ, tiêu đề Unit), đúng lưu ý "không cần dịch nghĩa tiếng Việt từ sách
  này vì giải thích tự viết lại theo đúng format dự án".
- **Phát hiện quan trọng, cần chủ dự án biết**: quét toàn bộ 340 trang (21.216 dòng, 148 header
  "Unit") xác nhận **file PDF này chỉ có phần lý thuyết/giải thích (mục A/B/C/D mỗi Unit kiểu Murphy's
  Grammar in Use) — không có phần bài tập (Exercises) và không có Answer key ở bất kỳ đâu**, kể cả
  cuối sách (grep tìm cấu trúc đánh số bài tập "1.1/1.2", chỗ trống "_____", mục "Exercises"/"Answer
  key" đều ra 0 kết quả). Do đó **không thể soạn câu luyện tập trắc nghiệm nguồn `egu` mà không bịa
  đáp án** — theo đúng CLAUDE.md "không tự bịa đáp án, thiếu thì để trống, báo lại chủ dự án",
  `tasks/dot47/egu_sample_additions.json` để trống (`[]`) thay vì tự chế câu hỏi mới, khác với kế
  hoạch ban đầu ở mục 3 Phần B phía trên (giả định sách có Answer key sẵn). Nếu chủ dự án có bản PDF
  khác của English Grammar in Use có kèm exercises, gửi thêm để làm tiếp phần bài tập; còn với bản
  hiện tại, nguồn `egu` chỉ nên dùng cho phần lý thuyết.
- Đã soạn xong phần lý thuyết **10/136 Unit đầu** vào `tasks/dot47/egu_theory_draft.json` (`egu_01`–
  `egu_10`, đúng schema `schema_grammar_theory.md`): Unit 1 Present Continuous, Unit 2 Present
  Simple, Unit 3 Present Continuous & Simple (1), Unit 4 Present Continuous & Simple (2), Unit 5 Past
  Simple, Unit 6 Past Continuous, Unit 7–8 Present Perfect (1)(2), Unit 9 Present Perfect Continuous,
  Unit 10 Present Perfect Continuous & Simple. `relatedTopic` khớp 6/10 bài với chủ đề có sẵn trong
  `grammar.json` ("Thì hiện tại tiếp diễn", "Thì hiện tại đơn", "Thì quá khứ đơn", "Thì quá khứ tiếp
  diễn", "Thì hiện tại hoàn thành" ×2); 4/10 bài để `null` (Unit 3, 4 là bài so sánh 2 thì/liệt kê
  động từ không dùng tiếp diễn, không map 1:1 vào 1 chủ đề thì có sẵn; Unit 9, 10 nói về "hiện tại
  hoàn thành tiếp diễn" — app hiện chưa có chủ đề thì này). Nội dung lý thuyết tự viết lại bằng tiếng
  Việt theo văn phong dự án; mọi câu ví dụ tiếng Anh lấy nguyên văn từ sách (đối chiếu trực tiếp bản
  trích `-layout`, không bịa). Đã chạy kiểm tra Python xác nhận id duy nhất và `relatedTopic` (khi
  khác `null`) khớp đúng tên chủ đề có thật trong `grammar.json` — PASS.
- Còn lại: 126 Unit lý thuyết chưa làm (Unit 11–136 của sách, ví dụ Future, Modals, Passive,
  Conditionals, Reported speech, Relative clauses, Articles, Prepositions, Phrasal verbs...). Phần
  bài tập nguồn `egu` coi như không khả thi với file PDF hiện có.

### Nhánh `English Grammar In Use` Unit 11-70 (Claude Code, agent riêng chạy song song, 2026-12-27)

- Nhận nhiệm vụ làm tiếp Unit 11-70 (60 Unit) sau khi agent khác đã làm xong Unit 1-10 và một agent
  khác đang làm song song Unit 71-136 — không đụng vào 2 file nháp đó.
- Quy trình: `pdftotext -layout` toàn bộ 340 trang vào `/tmp/egu_part_11_70/full_layout.txt` (thư mục
  tạm, không commit), xác định đúng trang từng Unit theo header "Unit N." trong bản trích; tự viết lại
  giải thích tiếng Việt theo văn phong dự án (không dịch máy phần tiếng Việt lỗi font trong PDF), mọi
  câu ví dụ tiếng Anh lấy nguyên văn từ bản trích, không bịa.
- Kết quả: **60/60 bài lý thuyết** (`egu_11`–`egu_70`) ghi vào file nháp riêng
  `tasks/dot47/egu_theory_partB.json` — phủ: present perfect (continuous), past perfect/continuous,
  have/have got, used to, các thì tương lai (going to/will/shall/future continuous/future perfect),
  mệnh đề thời gian When/If, modal verbs (can/could/may/might/must/have to/should/had better),
  requests, câu điều kiện (3 loại) + câu ước, bị động (3 bài + it is said that + have something done),
  câu tường thuật (2 bài), câu hỏi (2 bài), trợ động từ, câu hỏi đuôi, verb + -ing/to (Unit 52-67),
  danh từ đếm được/không đếm được (Unit 68-70).
- Kiểm tra Python cuối cùng: đúng 60 id liên tục, không trùng/thiếu, đủ schema
  (`rule_table`/`pattern_table` luôn có mặt dù `null`), `relatedTopic` khi khác `null` khớp đúng tên
  chủ đề có thật trong `grammar.json` — PASS. **25/60 bài** khớp được `relatedTopic` (các thì đã có
  sẵn, "Động từ khuyết thiếu", "Câu điều kiện", "Câu ước", "Câu bị động", "Câu gián tiếp", "Từ
  nối/Liên từ", "Nâng cao · Câu hỏi đuôi"); 35/60 để `null` vì là bài so sánh 2 thì/mẫu câu/verb
  pattern mà app chưa có chủ đề tương ứng 1:1 (không tự tạo chủ đề giả để khớp).
- Chưa làm: Unit 71-136 (agent khác phụ trách), chưa gộp 3 file nháp `egu_theory_draft.json` (1-10),
  `egu_theory_partB.json` (11-70), file Unit 71-136 thành 1 file `grammar_theory.json` chính thức —
  việc gộp + rà soát nội dung nên để sau khi cả 3 nhánh xong, tránh đụng độ.

### Nhánh English Grammar In Use Unit 71 trở đi (chỉ lý thuyết) — agent riêng, 2026-12-27

- Chạy song song với agent làm Unit 11–70. Soạn xong lý thuyết **Unit 71–95** (25 bài, `egu_71`–`egu_95`)
  vào file nháp mới `tasks/dot47/egu_theory_partC.json`, đúng schema `schema_grammar_theory.md`:
  - Unit 71–77: Mạo từ a/an và the (lần đầu/nhắc lại, vật cụ thể/chung chung, the+danh từ số ít chỉ cả
    loài, the+tính từ chỉ nhóm người/quốc tịch, tên riêng địa lý/công trình có và không có the).
  - Unit 78–83: Danh từ số ít/số nhiều đặc biệt (trousers/scissors, -ics, danh từ tập thể), noun+noun,
    -'s và of, a friend of mine/my own, đại từ phản thân (myself...) và each other, there... và it...
  - Unit 84–90: Lượng từ — some/any, no/none/any, much/many/little/few/a lot/plenty, all/most/none of,
    both/neither/either, all/every/whole, each/every.
  - Unit 91–95: 5 bài mệnh đề quan hệ — who/that/which cơ bản, chủ ngữ/tân ngữ và lược bỏ, whose/whom/
    where, 2 kiểu mệnh đề (xác định không dấu phẩy / không xác định có dấu phẩy), giới từ+whom/which và
    all of whom/which.
- `relatedTopic` khớp chủ đề có sẵn trong `grammar.json`: Unit 71-77 → "Mạo từ", Unit 84-90 → "Lượng từ",
  Unit 91-95 → "Mệnh đề quan hệ". Unit 78-83 để `null` (danh từ số ít/nhiều, noun+noun, sở hữu cách, đại
  từ phản thân, there/it — chưa có chủ đề khớp sẵn trong kho câu hỏi hiện có).
- Quy trình: `pdftotext -layout` toàn bộ 340 trang vào `/tmp/egu_part_71_end/full.txt`, xác định vị trí
  từng Unit bằng mốc "Unit N." (grep), đọc nguyên văn câu ví dụ tiếng Anh (sạch 100%, không cần OCR —
  đúng phát hiện của agent trước), tự viết lại giải thích tiếng Việt theo văn phong dự án, không bịa nội
  dung ngữ pháp. Chạy kiểm tra Python sau mỗi lô (id duy nhất, `relatedTopic` khớp chủ đề thật) — PASS cả
  4 lần (7 → 13 → 20 → 25 bài cộng dồn).
- Xác nhận lại: sách có tổng cộng **136 Unit** (không phải 148 như ước tính ban đầu — đã kiểm tra hết file,
  Unit cuối là Unit 136 "Phrasal verbs"; có một chỗ đánh số trùng "Unit 129" xuất hiện 2 lần liên tiếp
  trong bản gốc — có thể lỗi đánh số gốc của sách, cần lưu ý khi làm tiếp Unit 128-130).
- Còn lại: **Unit 96–136 chưa làm** (41 bài — adjectives/adverbs, so/such, enough/too, quite/rather, so
  sánh (3 bài còn lại ngoài 104-106 đã map "So sánh hơn"/107 "So sánh nhất"), word order, still/yet/
  already, even, liên từ (although/in case/unless/as/like-as/as if), giới từ thời gian/nơi chốn (Unit
  118-127), noun/adjective/verb+preposition (Unit 128-135), phrasal verbs (Unit 136)). Không sửa file
  thật, không git commit.

## QC Track 2 — Claude Code (2026-12-27)

Đã đọc lại toàn bộ diff (`Navigation.tsx`, `App.tsx`, `GrammarTheory.tsx`, `vstep/App.tsx`,
`vstep/Guide.tsx`, `vstep/Results.tsx`, `data.ts`, `check_data.py`, `styles.css`/`dashboard.css`) thay
vì chỉ tin báo cáo, rồi tự chạy lại toàn bộ kiểm tra:

- `npx tsc -b` — PASS (sạch, không lỗi).
- `python3 tools/check_data.py` — PASS, **8.034 id** (chưa đổi vì `grammar_theory.json` thật chưa có
  trong `public/data/`, đúng như kỳ vọng — Track 1 chưa xong).
- `npm run build` — PASS, ra đủ `dist/index.html` + `dist/vstep/index.html`.
- `npm run test:regression` — PASS 5/5. `npm run test:vstep` — PASS 3/3.
- Đối chiếu code: header mới đúng thứ tự Logo → Menu (4 tab) → dropdown hệ thi (`<details>`/`<summary>`,
  đóng khi bấm ra ngoài hoặc Esc) → Setting, đúng mục 6.C.2. VSTEP dùng chung `AppHeader`/`SkillTile`/
  `GrammarTheory` với Aptis (đúng hướng "cân bằng layout" mục 6.C.1 — không phải tự vẽ lại UI VSTEP mà
  dùng chung component nên 2 bên tự động đồng nhất). Nội dung "Hướng dẫn" VSTEP cũ dời vào
  `<details>` "Cấu trúc và cách tính điểm" trong màn "Bậc", đúng pattern Đợt 45. `data.ts` chỉ tính 3
  nguồn sách mới vào kho luyện khi `status !== 'draft'` — đúng ý để câu nháp của tôi không lọt vào
  luyện tập thật trước khi duyệt nội dung. `check_data.py` có thêm kiểm schema `grammar_theory.json`
  (bảng đủ số cột, `relatedTopic` phải khớp 1 chủ đề có thật) — chặn được lỗi hình dạng dữ liệu sớm.

**2 vấn đề phát hiện, cần Codex xử lý trước khi deploy:**

1. **[Chặn deploy] Header tràn ngang ở khổ điện thoại thật (430×932)** — tự dựng `vite preview` +
   chụp bằng Chrome headless (không chỉ đọc code): cả 2 trang `/` (Aptis) và `/vstep/` đều bị tràn —
   hàng 1 (logo + 4 tab) bị cắt chữ "CEFR Level"/"Bậc" ở mép phải, hàng 2 (dropdown hệ thi + Aa + nút
   sáng/tối) bị cắt luôn nút sáng/tối, không hiện hết. Ảnh chụp lưu tạm trong phiên làm việc này (không
   commit vào repo). Khả năng cao do `grid-template-columns: auto minmax(0,1fr) auto` ở
   `dashboard.css` (`@media max-width:1020px`) không đủ co cho 4 tab + dropdown + 2 nút cài đặt trong
   ~380px còn lại sau logo — cần Codex tự đo lại bằng DevTools responsive 390-430px, không chỉ tin
   mô tả này.
2. **[Nên sửa] `src/components/GrammarTheory.tsx` import thẳng `../../tasks/dot47/grammar_theory_sample.json`**
   — tức code production phụ thuộc vào 1 file nháp nằm trong thư mục theo dõi task (`tasks/`), không
   phải thư mục dữ liệu/mã nguồn chính thức. Rủi ro: nếu file nháp này bị xoá/đổi tên/dọn dẹp sau khi
   task xong (theo đúng vòng đời bình thường của thư mục `tasks/`), app sẽ vỡ build. Nên dời sample
   này vào `src/` (hoặc bỏ hẳn fallback mẫu, chỉ hiện "chưa có bài học" khi thiếu
   `public/data/grammar_theory.json`) trước khi deploy thật.

Trạng thái: **chưa merge/deploy** — đang chờ Codex sửa 2 điểm trên, Claude Code tiếp tục Track 1
(soạn tiếp nội dung) song song.

## Tiến độ nhánh `Destination B2...pdf` (agent riêng, 2026-12-27)

- OCR 258 trang ảnh quét bằng `pdftoppm -r 300 -png` + `tesseract --psm 6` (file trung gian ở
  `/tmp/destb2_ocr/`, không đụng repo). Sách có 14 Unit Grammar xen kẽ 14 Unit Vocabulary + 2 Progress
  Test; mỗi Unit Grammar có đúng 1 bài trắc nghiệm 4 đáp án "Choose/Circle the correct answer" khớp
  định dạng thi thật — các dạng bài khác (rewrite câu, điền từ, nối câu) không lấy, đúng quyết định
  mục 0.4.
- Đã đối chiếu Answer Key gốc ở cuối sách (đọc trực tiếp ảnh trang, không chỉ tin OCR chữ) và soạn xong
  **9/14 Unit Grammar có bài trắc nghiệm dạng câu độc lập**: Unit 1 (thì hiện tại), Unit 3 (thì quá
  khứ), Unit 7 (mạo từ + lượng từ, 2 bài), Unit 11 (so/such/enough/too), Unit 15 (thể sai khiến), Unit
  19 (cấu trúc câu hỏi), Unit 23 (mệnh đề quan hệ), Unit 25 (câu ước/quá khứ không có thật), Unit 27
  (đảo ngữ). **Bỏ qua Unit 5, 9, 13 (phần bài trắc nghiệm), 17** vì bài trắc nghiệm của các Unit này
  nằm trong một đoạn văn cloze liền mạch, không tách thành câu độc lập an toàn được trong lô này.
  **Unit 21 (Reported speech) chưa làm** — chưa tìm thấy đúng vị trí bài trắc nghiệm trong thời gian
  cho phép, để lại cho lô sau.
- Kết quả: **100 câu trắc nghiệm mới** (`db2_0001`–`db2_0100`, `source: "destination_b2"`,
  `status: "draft"`) tại `tasks/dot47/destination_b2_sample_additions.json`, đã tự kiểm tra Python (id
  duy nhất, chỉ số đáp án hợp lệ, đủ 4 lựa chọn, không còn chữ A/B/C/D trong lời giải). Phân bổ vào các
  chủ đề "Nâng cao": gộp thêm vào nhóm Bộ đã có (Mạo từ · Bộ 4, Lượng từ · Bộ 6, Mệnh đề quan hệ · Bộ 4,
  Đảo ngữ · Bộ 4, Câu ước) và tạo chủ đề mới (Thì động từ hỗn hợp nhiều thì, So/such/enough/too, Thể sai
  khiến, Cấu trúc câu hỏi).
- Kèm **9 bài lý thuyết tóm tắt** (`db2_01`–`db2_09`) tại `tasks/dot47/destination_b2_theory_draft.json`
  đúng schema `schema_grammar_theory.md`, tương ứng 9 Unit trên — tổng hợp lại quy tắc ngữ pháp chuẩn
  (không chép nguyên văn cách trình bày của sách).
- Còn thiếu so với phạm vi đầy đủ của sách: Unit 5/9/13(cloze)/17/21 (Grammar), toàn bộ 14 Unit
  Vocabulary (ngoài phạm vi nhiệm vụ Grammar), và phần dịch/mở rộng ví dụ gốc của 2 trang trình bày đầu
  mỗi Unit (hiện chỉ có bản tóm tắt quy tắc).

### Phần 2 — xử lý nốt Unit 5, 9, 13, 17, 21 (agent riêng, 2026-12-27, dùng lại cache OCR cũ)

- Dùng lại `/tmp/destb2_ocr/` (ảnh + text đã OCR từ lô trước) + OCR bổ sung ở `/tmp/destb2_ocr_partB/`,
  đối chiếu lại toàn bộ 4 trang gốc của từng Unit 5/9/13/17/21 (không chỉ phần đã bị bỏ qua) để xác
  định chính xác Unit nào thực sự có bài "Choose/Circle the correct answer" 4 đáp án.
- **Phát hiện quan trọng**: mô tả "cloze liền mạch" của lô trước chỉ đúng với **Unit 9, 13, 17** — mỗi
  Unit này có đúng 1 đoạn văn cloze (10-15 chỗ trống) với **4 lựa chọn A/B/C/D cho từng chỗ trống**
  (không phải điền tự do). Đọc kỹ từng câu trong đoạn văn: **mọi chỗ trống đều xác định được đáp án chỉ
  bằng 1 câu văn chứa nó** (có chỗ 2-3 chỗ trống chung 1 câu thì giữ nguyên câu đó, điền sẵn đáp án của
  chỗ trống kia làm ngữ cảnh) — không chỗ nào cần đọc cả đoạn mới suy ra đáp án, nên tách an toàn thành
  câu hỏi độc lập được toàn bộ, đối chiếu từng câu với Answer Key gốc (đọc ảnh trang, không chỉ tin OCR).
  Ngoài ra Unit 13 còn có 1 bài trắc nghiệm độc lập riêng (mục F, 10 câu, không phải cloze) mà lô trước
  bỏ sót hoàn toàn.
- **Unit 5 và Unit 21 không có bài trắc nghiệm 4 đáp án nào trong toàn bộ 4 trang Grammar của Unit**
  (đã đọc hết từng trang bằng ảnh gốc để xác nhận) — khác với suy đoán ban đầu. Các bài tập của 2 Unit
  này chỉ gồm: tick/sửa câu sai, circle 2 lựa chọn (không phải 4), điền từ tự do, viết lại câu đồng
  nghĩa, ghép câu — đúng quyết định mục 0.4 thì không có dạng nào khớp định dạng thi trắc nghiệm thật.
  → **Unit 5, Unit 21 dứt khoát không có nguồn để soạn câu hỏi mới**, không phải do rủi ro tách cloze mà
  do sách không có đề đúng định dạng ở 2 Unit này.
- Kết quả: **47 câu trắc nghiệm mới** (`db2_0101`–`db2_0147`, `source: "destination_b2"`,
  `status: "draft"`) tại `tasks/dot47/destination_b2_sample_additions_partB.json` — 10 câu Unit 9 (câu
  điều kiện hỗn hợp, gộp vào `Nâng cao · Câu điều kiện · Bộ 5`), 22 câu Unit 13 (10 câu mục F + 12 câu
  cloze mục H, động từ khuyết thiếu, gộp vào `Nâng cao · Động từ khuyết thiếu · Bộ 9` mới), 15 câu
  Unit 17 (cloze mục I, danh động từ/nguyên mẫu, gộp vào `Nâng cao · Động từ nguyên mẫu · Bộ 6`). Đã tự
  kiểm tra Python (id duy nhất trong file, đủ 4 lựa chọn, chỉ số đáp án hợp lệ).
- Kèm **3 bài lý thuyết mới** (`db2_10`–`db2_12`, Unit 9/13/17) tại
  `tasks/dot47/destination_b2_theory_partB.json` đúng schema, `relatedTopic` trỏ về "Câu điều kiện" và
  "Động từ khuyết thiếu" (chủ đề cơ bản đã có sẵn trong `grammar.json`); Unit 17 (danh động từ/nguyên
  mẫu) để `null` vì app chưa có chủ đề cơ bản tương ứng, chỉ có các chủ đề "Nâng cao".
- Cả 2 file vẫn là **bản nháp**, chưa merge vào `public/data/`, chưa git commit.
- **Kết luận cuối cùng cho toàn bộ 14 Unit Grammar của sách**: 12/14 Unit đã khai thác xong (Unit
  1,3,7,9,11,13,15,17,19,23,25,27 — Unit 7 và 13 có nhiều hơn 1 bài); **Unit 5 và Unit 21 không có bài
  tập trắc nghiệm 4 đáp án trong sách nên không thể bổ sung thêm**, coi như đã khảo sát đầy đủ, không
  cần giao lại cho lô sau.

- **2026-12-27** — Đợt 47 (nhánh Bài 15-27 của `ngu-phap-giao-tiep.pdf`, agent riêng chạy song song
  với agent làm Bài 1-14 — đã xong trước đó — và agent làm Bài 28-41 của cùng cuốn). Trích
  `pdftotext -layout` toàn bộ 418 trang vào `/tmp/ngpgt_partA/full.txt` (không đụng repo), xác định
  đúng trang nội dung từng bài (dòng "Bài N: Tên bài") và đối chiếu từng câu với mục "Đáp án và bài
  mẫu" cuối sách (dòng "Bài N. Tên bài" trong phần đáp án, khoảng trang 366-396) trước khi ghi — không
  suy đoán đáp án nào.
- Kết quả: **13 bài lý thuyết mới** (`gt_15`–`gt_27`) tại `tasks/dot47/ngpgt_partA_theory.json` đúng
  schema (37 "usages" tổng cộng) — Bài 15 Hiện tại đơn, 16 Hiện tại tiếp diễn, 17 Quá khứ đơn, 18 Will,
  19 Be going to, 20 Hiện tại hoàn thành (đều thuộc Phần 3 — relatedTopic trỏ đúng 6 chủ đề thì tương
  ứng đã có sẵn: "Thì hiện tại đơn/tiếp diễn", "Thì quá khứ đơn", "Thì tương lai đơn/gần", "Thì hiện
  tại hoàn thành"); 21 Can/can't, 22 Must/have to·Mustn't—Don't have to, 23 Should/shouldn't (Phần 4 —
  relatedTopic gộp chung vào "Động từ khuyết thiếu" đã có); 24 Let's/let's not, 25 Would like (Phần 4
  — để `null`, app chưa có chủ đề cơ bản tương ứng, chỉ khác về cấu trúc câu, không phải động từ khuyết
  thiếu điển hình); 26 Tính từ (Phần 5 — để `null`, app chỉ có chủ đề so sánh/trạng từ, chưa có "Tính
  từ" cơ bản riêng); 27 Trạng từ chỉ cách làm (Phần 5 — relatedTopic trỏ "Trạng từ" đã có).
- Kèm **212 câu trắc nghiệm mới** (`ngpgtA_0001`–`ngpgtA_0212`, `source: "ngpgt"` như quy ước, `status:
  "draft"`) tại `tasks/dot47/ngpgt_partA_practice.json` — gồm cả mục "Luyện tập" theo từng cách dùng
  (đổi từ dạng điền từ vào bảng từ của sách sang trắc nghiệm 1 đáp án đúng, giữ nguyên các lựa chọn
  gốc) và "Luyện tập tổng hợp" cuối mỗi bài (giữ nguyên 4 lựa chọn A/B/C/D gốc, bỏ ký hiệu chữ cái).
  Dùng tiền tố ID riêng `ngpgtA_` (khác `ngpgt_` của Bài 1-14 và Bài 28-41) để tránh đụng số khi ba
  nhánh ghi song song — chủ dự án sẽ đổi lại tiền tố và nối số thứ tự khi merge.
- Bỏ qua, không đưa vào: mục "Nhận diện và sửa lỗi" và "Ứng dụng thực tế" của cả 13 bài (đúng quyết
  định mục 0.4 — không khớp định dạng trắc nghiệm 1 đáp án của đề thi thật).
- Đã tự kiểm tra Python: 212 id duy nhất trong file, `0 <= a < len(o)`, `len(o) in (3, 4)`,
  `source`/`status` đúng quy ước, mỗi "e" có đúng 3 đoạn cách nhau `\n\n`, không có ký hiệu A/B/C/D còn
  sót trong lời giải hay trong mảng "o".
- Cả 2 file vẫn là **bản nháp**, chưa merge vào `public/data/`, chưa git commit.

## Tổng kết sau khi gộp các nhánh chạy song song (2026-12-27)

8 agent (Claude Code, chạy song song theo yêu cầu "chia agent ra") đã xử lý xong lô đầu/hết của cả 3
cuốn, mỗi agent ghi vào file nháp riêng để tránh đụng độ khi ghi đồng thời. Đã gộp lại thành 1 bộ
thống nhất cho mỗi cuốn, đổi số ID cho liên tục, chạy kiểm tra Python toàn bộ — **PASS**:

- **`ngu-phap-giao-tiep.pdf` — HẾT SÁCH, 41/41 bài** (`gt_01`–`gt_41` tại
  `tasks/dot47/grammar_theory_sample.json`), **588 câu luyện tập** (`ngpgt_0001`–`ngpgt_0588` tại
  `tasks/dot47/grammar_sample_additions.json`). Mọi đáp án đã đối chiếu với mục "Đáp án và bài mẫu"
  cuối sách. Nhiều chủ đề ngữ pháp cơ bản hoàn toàn mới được tạo (xem log các "Lô"/"nhánh" phía trên
  để biết chi tiết từng bài).
- **`Destination B2 Grammar...pdf` (Nâng cao, OCR 258 trang scan) — đã khảo sát đủ 14/14 Unit Grammar**:
  12 Unit có câu hỏi hợp lệ, 2 Unit (5, 21) xác nhận không có bài trắc nghiệm 4 đáp án trong sách nên
  không có gì để lấy thêm (không phải bỏ sót). Kết quả: **12 bài lý thuyết** (`db2_01`–`db2_12` tại
  `tasks/dot47/destination_b2_theory_draft.json`), **147 câu luyện tập** (`db2_0001`–`db2_0147` tại
  `tasks/dot47/destination_b2_sample_additions.json`), `source: "destination_b2"`. 14 Unit Vocabulary
  của sách không làm (ngoài phạm vi, chỉ lấy phần Grammar).
- **`English Grammar In Use - Vietnamese.pdf` — HẾT SÁCH, 136/136 Unit** (`egu_01`–`egu_136` tại
  `tasks/dot47/egu_theory_draft.json`). Xác nhận file PDF này **không có phần bài tập/đáp án nào trong
  toàn bộ 340 trang** (đã quét kỹ xác nhận) nên **không có câu luyện tập nguồn `egu`**
  (`tasks/dot47/egu_sample_additions.json` là mảng rỗng `[]`, không bịa) — chỉ có phần **lý thuyết
  tham khảo**. Nếu chủ dự án có bản PDF khác của sách này có kèm Exercises/Answer key, có thể bổ sung
  phần câu luyện tập cho nguồn `egu` sau.
  - **Lô cuối (2026-12-27, Unit 96–136)**: hoàn tất 41 Unit cuối cùng (tính từ/trạng từ, so sánh,
    so/such, enough/too, quite/rather, trật tự từ, still/yet/already, even, các liên từ
    although/in case/unless/as/like-as/as if, giới từ thời gian/nơi chốn, noun/adjective/verb +
    preposition, phrasal verbs). **Phát hiện và xử lý lỗi đánh số gốc của sách**: nhãn "Unit 129"
    xuất hiện 2 lần liên tiếp trong PDF gốc cho 2 nội dung khác nhau ("Noun + preposition" và
    "Adjective + preposition (1)"), đồng thời nhãn "Unit 128" bị thiếu hẳn — xác nhận đây là lỗi in ấn
    của chính cuốn sách (đối chiếu nội dung thực tế: Unit 127 "By" → Unit 130 "Adjective + preposition
    (2)" chỉ có 2 unit nội dung ở giữa nhưng 2 nhãn "129"). Đã xử lý bằng cách đánh lại số liên tục
    theo đúng thứ tự xuất hiện trong sách: `egu_128` = "Noun + preposition" (nhãn gốc "129" lần 1),
    `egu_129` = "Adjective + preposition (1)" (nhãn gốc "129" lần 2), giữ nguyên `egu_130` = "Adjective
    + preposition (2)" như sách. Tổng số Unit nội dung (96→136) đúng 41, khớp hoàn toàn với số lượng
    `egu_96`–`egu_136` cần tạo, không thừa không thiếu.
  - Chủ đề mới (relatedTopic null — app Cơ bản chưa có) phát sinh ở lô này: "-ing and -ed clauses",
    "Adjectives ending in -ing and -ed", "Adjectives: word order", "So and such", "Enough and too",
    "Quite and rather", "Word order (1)/(2)", "Still, yet, already; any more/any longer/no longer",
    "Even" (`egu_96`–`egu_98`, `egu_101`–`egu_103`, `egu_108`–`egu_111`). Các Unit còn lại khớp vào chủ
    đề Cơ bản đã có: "So sánh hơn" (`egu_104`–`egu_106`), "So sánh nhất" (`egu_107`), "Trạng từ"
    (`egu_99`–`egu_100`), "Từ nối/Liên từ" (`egu_112`–`egu_117`), "Giới từ" (`egu_118`–`egu_135`),
    "Cụm động từ" (`egu_136`). Đã chạy kiểm tra Python xác nhận: đúng 136/136 lesson, id duy nhất và
    liên tục `egu_01`→`egu_136`, mọi `relatedTopic` khác null đều khớp tên chủ đề thật trong
    `grammar.json`.

Tất cả vẫn là **bản nháp** (`status: "draft"`), chưa đụng `public/data/*.json` thật, chưa git commit.
Các file nháp trung gian của từng nhánh (partA/partB/partC) đã được gộp và xoá, chỉ còn giữ 6 file
chính thức nêu trên.

## Việc cần làm

- [x] (Claude Code) Chốt schema `grammar_theory.json`, làm mẫu Bài 1 — **chờ chủ dự án duyệt mẫu**.
- [x] (Claude Code) Làm hết `ngu-phap-giao-tiep.pdf` (41/41 bài) — xem "Tổng kết" ở trên.
- [x] (Claude Code) OCR + soạn bài từ `Destination B2` (Nâng cao) — đã khảo sát đủ 14/14 Unit Grammar.
- [x] (Claude Code) `English Grammar In Use` (Cơ bản) — hoàn tất lý thuyết **136/136 Unit**, **không có
      bài tập trong PDF này** nên phần câu luyện tập nguồn `egu` bỏ trống, chờ chủ dự án quyết định có
      bản PDF khác kèm exercises hay không.
- [ ] Chủ dự án duyệt mẫu nội dung (đọc thử vài bài/câu ở 3 cuốn) trước khi Claude Code làm QC vòng
      cuối và đề xuất đưa vào `public/data/` thật.
- [x] (Codex) Dựng màn "Lý thuyết ngữ pháp cơ bản" (dùng chung Aptis/VSTEP) + liên kết sang luyện tập.
- [x] (Codex) Đổi tên/thêm tab theo mục 6.C.1: Aptis = Kiến thức·Luyện tập·Thi Thử·CEFR Level; VSTEP =
      Kiến thức·Luyện tập·Thi Thử·Bậc (dời nội dung "Hướng dẫn" cũ vào trong màn "Bậc").
- [x] (Codex) Đổi `ExamSwitch` thành 1 nút dropdown hệ thi, dời vị trí theo mục 6.C.2
      (Logo → Menu/tab chính → dropdown hệ thi → Setting).
- [x] (Codex) Rà và cân bằng lại layout VSTEP cho đồng đều với Aptis (chủ dự án phản ánh đang lệch).
- [x] Kiểm tra mã và kho hiện tại: `npm run check:data`, `npm run build`, `npm run test:regression`, `npm run test:vstep`.
- [ ] Chạy lại kiểm tra dữ liệu và luồng luyện tập sau khi Track 1 hoàn tất.
- [x] Claude Code (BA/QC) rà lại độc lập Track 2 (2026-12-27): đọc diff, tự chạy lại toàn bộ kiểm tra,
      tự dựng `vite preview` + chụp Chrome headless 430×932 — xem mục "QC Track 2" ở trên.
- [ ] (Codex) **Sửa lỗi tràn ngang header ở 430px** (Aptis + VSTEP) — xem chi tiết mục "QC Track 2".
- [ ] (Codex) Dời `grammar_theory_sample.json` ra khỏi `tasks/dot47/`, không để production import từ
      thư mục `tasks/` — xem chi tiết mục "QC Track 2".
- [ ] Claude Code (BA/QC) rà lại vòng 2 sau khi Codex sửa 2 điểm trên + sau khi Track 1 xong: so khớp
      số lượng câu mới với nguồn gốc, đọc mẫu ngẫu nhiên đối chiếu đáp án, kiểm tra OCR không bịa nội
      dung, chụp lại màn hình 430px xác nhận hết tràn trước khi deploy.

## Nhánh thư mục ảnh "kien thuc" — phần A

Nguồn: thư mục ảnh chụp màn hình 1 tài liệu lý thuyết ngữ pháp theo "CHUYÊN ĐỀ" tại
`../Source de thi/kien thuc/` (72 ảnh, sort theo tên = đúng thứ tự trang gốc). Agent A xử lý **36 ảnh
đầu** (07.35.11–07.41.49, tiền tố id `kt_`), agent B xử lý 36 ảnh còn lại (xem mục "phần B" bên dưới).

- **Agent A** (2026-12-27): đã đọc hết 36 ảnh được giao, không có ảnh nào mờ/không đọc được phải bỏ
  qua. Soạn **16 lesson** (`kt_01`–`kt_16`) vào file riêng `tasks/dot47/kienthuc_theory_partA.json`,
  khớp với **15 "CHUYÊN ĐỀ"** trong tài liệu gốc (Chuyên đề XII "Mệnh đề quan hệ" được tách thành 2
  lesson `kt_12`/`kt_13` vì phần "mệnh đề quan hệ rút gọn" khớp đúng 1 chủ đề đang thiếu, cần tách
  riêng để gắn đúng `relatedTopic`):
  - `kt_01` CHUYÊN ĐỀ I: Thì động từ (bảng tổng hợp 12 thì) — khớp **"Thì động từ (hỗn hợp nhiều thì)"**.
  - `kt_02` CHUYÊN ĐỀ II: Sự phối thì — khớp **"Phối thì"**.
  - `kt_03` CHUYÊN ĐỀ III: Sự hòa hợp chủ ngữ — động từ (21 quy tắc) — khớp **"Hòa hợp chủ ngữ và động từ"**.
  - `kt_04` CHUYÊN ĐỀ IV: Danh động từ (Gerund/Present participle, 32 động từ + Ving) — khớp **"Danh động từ"**.
  - `kt_05` CHUYÊN ĐỀ V: Động từ nguyên mẫu (71 động từ + to V, 16 động từ + to V/Ving/bare hỗn hợp) —
    khớp **"Động từ nguyên mẫu"**.
  - `kt_06` CHUYÊN ĐỀ VI: Thức giả định (subjunctive, would rather, câu điều kiện/ước/as if/it's
    time/otherwise) — khớp **"Giả định và điều ước"**.
  - `kt_07` CHUYÊN ĐỀ VII: Câu chủ động – bị động (bảng 9 thì + 13 dạng bị động đặc biệt: động từ quan
    điểm, giác quan, make/let, causative, mệnh lệnh, it's one's duty/possible, 7 động từ đặc biệt,
    need) — **bổ sung nâng cao** cho câu bị động cơ bản đã có, `relatedTopic: null`.
  - `kt_08` CHUYÊN ĐỀ VIII: Câu điều kiện — chỉ tóm tắt sơ đồ tổng hợp (đảo ngữ + loại hỗn hợp) vì
    câu điều kiện cơ bản đã có lý thuyết, `relatedTopic: null`, ghi chú rõ là bổ sung không thay thế.
  - `kt_09` CHUYÊN ĐỀ IX: Động từ khuyết thiếu (8 cặp modal dễ nhầm + modal + have + Vp2) —
    `relatedTopic: null` (không nằm trong 22 chủ đề ưu tiên).
  - `kt_10` CHUYÊN ĐỀ X: Câu tường thuật (bảng ngôi/trạng từ/thì chi tiết + động từ tường thuật + to
    V/Ving) — bổ sung chi tiết cho Câu tường thuật/gián tiếp cơ bản đã có, `relatedTopic: null`.
  - `kt_11` CHUYÊN ĐỀ XI: Câu hỏi đuôi — chủ đề hoàn toàn chưa có trong app, `relatedTopic: null`,
    ghi chú đề xuất chủ dự án cân nhắc bổ sung thành chủ đề luyện tập mới.
  - `kt_12` CHUYÊN ĐỀ XII: Mệnh đề quan hệ (đại từ/trạng từ quan hệ, 3 loại mệnh đề) — `relatedTopic:
    null` (app đã có "Mệnh đề quan hệ" nhưng chưa xác nhận khớp tuyệt đối tên).
  - `kt_13` Mệnh đề quan hệ rút gọn (4 cách: V-ing/Vp2/to V/cụm danh từ) — khớp **"Mệnh đề rút gọn
    (phân từ)"**.
  - `kt_14` CHUYÊN ĐỀ XIII: Các loại mệnh đề (độc lập/phụ thuộc: danh từ/trạng ngữ/quan hệ) — khớp
    **"Mệnh đề danh từ và cấu trúc câu"**.
  - `kt_15` CHUYÊN ĐỀ XIV: Mạo từ (A/AN, THE, không mạo từ) — `relatedTopic: null`.
  - `kt_16` CHUYÊN ĐỀ XV: Giới từ — **chỉ phần 1** (giới từ thời gian/vị trí/chuyển động/thể cách +
    collocation About/At/For/From/In/Of phần đầu); ảnh cuối cùng được giao (07.41.49) bị cắt ngay
    giữa danh sách collocation "Of" — phần còn lại của Chuyên đề Giới từ nằm trong lô ảnh của agent B,
    **cần ghép nối thủ công** khi tổng hợp 2 file `kienthuc_theory_partA.json` +
    `kienthuc_theory_partB.json` nếu muốn có 1 lesson Giới từ hoàn chỉnh. `relatedTopic: null`.
  - **Lưu ý về `relatedTopic`** (giống phát hiện của agent B ở phần B dưới đây): khi đối chiếu 8 tên
    chủ đề đã gắn (`Thì động từ (hỗn hợp nhiều thì)`, `Phối thì`, `Hòa hợp chủ ngữ và động từ`, `Danh
    động từ`, `Động từ nguyên mẫu`, `Giả định và điều ước`, `Mệnh đề rút gọn (phân từ)`, `Mệnh đề danh
    từ và cấu trúc câu`) với tên thật trong `public/data/grammar.json`, **tất cả đều lệch tiền tố**:
    tên thật luôn có dạng `"Nâng cao · <tên>"` (ví dụ `"Nâng cao · Phối thì · Bộ 1/2/3"`, `"Nâng cao ·
    Mệnh đề rút gọn (phân từ)"`). Đã giữ nguyên tên không tiền tố theo đúng danh sách 22 tên được giao
    trong task gốc (không tự ý đổi), chờ chủ dự án/Claude Code vòng QC quyết định thêm tiền tố `"Nâng
    cao · "` vào `relatedTopic` trong cả `kienthuc_theory_partA.json` và `partB.json`, hay sửa lại 22
    tên chủ đề gốc cho khớp.
  - Vẫn là bản nháp, chưa sửa `public/data/*.json` thật, chưa git commit, chưa deploy.

## Nhánh thư mục ảnh "kien thuc" — phần B

Nguồn mới: thư mục ảnh chụp màn hình 1 tài liệu lý thuyết ngữ pháp theo "CHUYÊN ĐỀ" tại
`../Source de thi/kien thuc/` (72 ảnh, sort theo tên = đúng thứ tự trang gốc). Chia 2 agent xử lý song
song: agent A (36 ảnh đầu, 07.35.11–07.41.49, tiền tố id `kt_`) và agent B (36 ảnh còn lại,
07.41.56–07.46.44, tiền tố id `ktB_`, file này) để không đụng độ ghi file.

- **Agent B** (2026-12-27): soạn **10 lesson** (`ktB_01`–`ktB_10`) vào file riêng
  `tasks/dot47/kienthuc_theory_partB.json`, gồm:
  - `ktB_01` — phần tiếp nối (không có tiêu đề CHUYÊN ĐỀ riêng trong ảnh 07.41.56–07.42.01) của một
    bảng collocation tính từ/động từ + giới từ (of/on/to/with) đã bắt đầu từ ảnh trước do agent A xử
    lý — cần nối ghép thủ công với phần đầu để có bảng đầy đủ.
  - `ktB_02` — CHUYÊN ĐỀ 16: Liên từ (sơ đồ flowchart → chuyển thành 3 bảng: liên từ kết hợp, tương
    quan, phụ thuộc).
  - `ktB_03` — CHUYÊN ĐỀ 17: Cụm động từ — **327 phrasal verbs** (STT 1–40 trong ảnh gốc, nhưng mỗi
    STT gồm nhiều cụm từ nên tổng cộng 327 mục), chia thành 17 usages (`17.1`–`17.17`, ~20 dòng/bảng).
  - `ktB_04` — CHUYÊN ĐỀ 18: Đảo ngữ (5 loại: No-phrases, Only, So/Such...that, câu điều kiện, các
    nhóm từ phủ định khác) — chuyển 5 sơ đồ flowchart thành 5 bảng.
  - `ktB_05` — CHUYÊN ĐỀ 19: Các cấp so sánh (so sánh bằng/không bằng/hơn/nhất/kép/gấp bội) —
    `relatedTopic: null` vì nội dung rộng hơn 2 chủ đề đã có sẵn "So sánh hơn"/"So sánh nhất" (chỉ
    trùng một phần), ghi chú rõ trong `note` là bổ sung.
  - `ktB_06` — CHUYÊN ĐỀ 20: Trật tự tính từ (OSASCOMP) — khớp đúng 1 trong 22 chủ đề đang thiếu.
  - `ktB_07` — CHUYÊN ĐỀ 21: Cấu tạo từ (đuôi từ nhận biết từ loại) + bảng 17 quy tắc trật tự từ trong
    câu (word order) đi kèm trong cùng ảnh.
  - `ktB_08` — CHUYÊN ĐỀ 22: Từ chỉ số lượng (Quantifiers: many/much, a few/a little, some/any,
    all/both, none/neither-either, most/each/every, other/another) — không nằm trong 22 chủ đề ưu
    tiên nhưng khớp chủ đề có sẵn **"Lượng từ"**.
  - `ktB_09` — CHUYÊN ĐỀ 23: Cụm từ cố định — **189 cụm** (STT 1–191 trong ảnh gốc, thiếu 2 mục do
    ảnh gốc có 1 STT bị lặp "Read between the lines" 2 lần liên tiếp, chỉ giữ 1 lần), chia 10 usages
    (`23.1`–`23.10`).
  - `ktB_10` — CHUYÊN ĐỀ 24: Thành ngữ — **200 idiom** (STT 1–200, đầy đủ), chia 10 usages
    (`24.1`–`24.10`).
  - **Lưu ý về `relatedTopic`**: 6/10 lesson (`ktB_01`, `ktB_02`, `ktB_04`, `ktB_06`, `ktB_09`,
    `ktB_10`) dùng đúng tên chủ đề được giao trong task ("Cụm từ cố định", "Liên từ", "Đảo ngữ", "Trật
    tự tính từ", "Thành ngữ") — nhưng khi đối chiếu với `public/data/grammar.json` thực tế, các chủ đề
    luyện tập hiện có lại mang tên **"Nâng cao · Cụm từ cố định"**, **"Từ nối/Liên từ"** (không phải
    "Liên từ" suông), **"Nâng cao · Đảo ngữ"**, **"Nâng cao · Trật tự tính từ"**, **"Nâng cao · Thành
    ngữ"** — tức có tiền tố "Nâng cao ·" hoặc tên khác đôi chút. Đã giữ nguyên tên như trong hướng dẫn
    gốc (không tự ý đổi) và ghi lại ở đây để chủ dự án/Claude Code vòng QC sau quyết định: sửa
    `relatedTopic` trong `kienthuc_theory_partB.json` thành tên có tiền tố "Nâng cao ·" đúng, hay sửa
    ngược lại tên chủ đề luyện tập cho khớp lý thuyết.
  - Không có ảnh nào mờ/không đọc được phải bỏ qua — toàn bộ 36 ảnh rõ, chép đầy đủ.
  - Vẫn là bản nháp, chưa sửa `public/data/*.json` thật, chưa git commit, chưa deploy.

## Bàn giao Track 2

- Cả hai hệ thi đọc `public/data/grammar_theory.json`. Khi tệp chưa có, tab Kiến thức hiển thị Bài 1 với nhãn “Bài học mẫu”.
- Liên kết có `relatedTopic` mở bộ câu hỏi cùng tên ở Aptis. Từ VSTEP, liên kết chuyển sang Aptis; nếu Aptis còn bài đang làm, app hỏi trước khi chuyển.
- Nguồn `ngpgt`, `egu`, `destination_b2` được tính vào kho luyện Aptis. Bản nháp từ ba nguồn này chỉ xuất hiện sau khi đổi trạng thái để đưa vào kho. Chạy lại build để cập nhật số chủ đề.
- Trên màn hình hẹp, logo và bốn tab nằm ở hàng trên. Bộ chọn hệ thi và cài đặt nằm ở hàng dưới.
