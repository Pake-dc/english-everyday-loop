# Báo cáo biên tập — 27 bài Phần 5, 6, 7 (đợt 49c)

File kết quả: `tasks/dot49/bien_tap_phan_5_6_7.json` (22 lesson object — gồm cả bài đích đã
được cập nhật usages/moreTopics và 5 bài giữ riêng). Đã validate JSON hợp lệ, không trùng
`id`, không trùng `usage.code` trong từng bài, mọi `relatedTopic`/`moreTopics` đều khớp
chuỗi thật trong `grammar.json`.

**Phát hiện chung quan trọng nhất:** gần như toàn bộ 27 bài được giao là **nội dung trùng
lặp gần như nguyên văn** (cùng ví dụ, cùng bảng, cùng ghi chú) với các bài đã biên tập
trong 94 bài trước — có vẻ các bài `gt_/egu_/ktB_/kt_/db2_` là sản phẩm của nhiều lượt
quét nguồn khác nhau cho cùng một nội dung gốc (sách "English Grammar in Use" + tài liệu
tiếng Việt khác), và phần lớn các cặp trùng đã được gộp một chiều trong đợt 94 bài trước
(nội dung của bài "còn lại" đã được copy sẵn vào bài "đã biên tập"). Việc của tôi chủ yếu
là xác nhận lại việc đó và dọn các bài trùng còn sót.

## A. Các bài ĐÃ GỘP (không còn đứng riêng)

### Phần 5 — Tính từ, trạng từ và so sánh

- **gt_31** ("Too") → gộp vào **gt_32** ("Too và enough"). Nội dung 31.1/31.2 trùng nguyên
  văn (từng câu ví dụ, bảng, note) với usage 54.1/54.2 đã có sẵn trong gt_32 → không thêm
  usage mới, chỉ loại gt_31 khỏi danh sách bài riêng.
- **db2_04** ("So, such, enough, too") — bài này dạy 2 điểm khác nhau trong 2 usage, nên
  tách gộp riêng từng usage:
  - usage 4.1 (so...that/such...that) trùng nguyên văn usage 55.2 của **egu_101** → gộp
    vào egu_101, không thêm nội dung mới.
  - usage 4.2 (enough/too) cùng điểm với gt_32 nhưng diễn đạt khác ví dụ một chút; tôi
    không thêm riêng usage này vào gt_32 vì nội dung tương đương đã được thêm từ egu_102
    (xem dưới) — tránh lặp 2 lần cùng một ý. **Cần Claude xem lại** nếu muốn giữ thêm ví dụ
    "too much work, too quick for the goalkeeper" của db2_04.
- **ktB_06** ("Trật tự tính từ OSASCOMP") → gộp vào **gt_26** ("Tính từ: vị trí và trật
  tự"). Nội dung 20.1 trùng nguyên văn usage 46.5 đã có trong gt_26 (gt_26 cũng đã có sẵn
  `moreTopics: ["Nâng cao · Trật tự tính từ"]` = đúng `relatedTopic` của ktB_06) → không
  thêm usage mới.
- **egu_98** ("Adjectives: word order...") → gộp vào **gt_26**. Cả 4 usage (98.1–98.4) đều
  trùng nguyên văn với 46.6, 46.7, 46.8, 46.4 đã có sẵn trong gt_26 → không thêm usage mới.
- **egu_99** ("Tính từ và trạng từ") → gộp vào **gt_27** ("Trạng từ"). Cả 7 usage
  (99.1–99.4, 100.1–100.3) trùng nguyên văn với 48.4–48.10 đã có sẵn trong gt_27 (gt_27
  cũng đã có `moreTopics` chứa "Trạng từ" = relatedTopic của egu_99) → không thêm usage mới.
- **egu_104** ("So sánh hơn") → gộp vào **gt_28** ("So sánh hơn", cùng relatedTopic). Toàn
  bộ nội dung đã trùng sẵn rải rác trong **gt_28** (104.2, 105.1–105.4, 105.5≈52.7, 104.1≈52.2)
  và trong **gt_30** ("So sánh bằng as…as", 106.1–106.3 trùng 51.3/51.4/51.6) → không cần
  thêm usage mới ở cả hai bài đích.
- **egu_107** ("Superlatives") → gộp vào **gt_29** ("So sánh nhất", cùng relatedTopic).
  Toàn bộ nội dung (107.1–107.6) đã trùng sẵn trong gt_29 (53.1 đã bao gồm công thức
  -est/most/bất quy tắc của 107.1) → không thêm usage mới.
- **egu_102** ("Enough and too") → gộp vào **gt_32**. 102.3/102.4 trùng nguyên văn 54.7/54.4
  đã có sẵn (bỏ qua). 102.1, 102.2 là diễn đạt khái quát hoá (enough đứng sau, too đứng
  trước; enough/too + danh từ) chưa có dạng phát biểu trực tiếp như vậy trong gt_32 → đã
  thêm làm 2 usage mới (code `54.8`, `54.9`, group **"Tổng hợp: vị trí enough và too"**).

### Phần 6 — Giới từ

- **egu_119** ("By and until. By the time...") → gộp vào **egu_118** ("For, during, while,
  by, until"). Cả 3 usage trùng nguyên văn 58.3/58.4/58.5 đã có sẵn → không thêm usage mới.
  `relatedTopic` của egu_119 là "Giới từ" (egu_118 chưa có `moreTopics`) → đã thêm
  `moreTopics: ["Giới từ"]` cho egu_118 (đã kiểm tra "Giới từ" là chủ đề thật trong
  grammar.json).
- **egu_120** ("At/on/in time") → gộp vào **gt_33** ("Giới từ chỉ thời gian: at, on, in",
  cùng relatedTopic "Giới từ"). Cả 4 usage trùng nguyên văn/trùng nội dung với
  57.4 (bảng tóm tắt), 57.5, 57.2+57.3 (note), 57.6 đã có sẵn → không thêm usage mới.
- **egu_121** ("On time/in time. At the end/in the end") → gộp vào **gt_33** (cùng
  relatedTopic). Cả 4 usage trùng nguyên văn 57.7–57.10 → không thêm usage mới.
- **egu_122** ("Giới từ chỉ nơi chốn: in/at/on") → gộp vào **gt_34** ("Giới từ chỉ nơi
  chốn: in, on, at, next to"). Cả 13 usage trùng nguyên văn 59.5–59.17 → không thêm usage
  mới. `relatedTopic` egu_122 là "Giới từ" (gt_34 chưa có moreTopics) → đã thêm
  `moreTopics: ["Giới từ"]` cho gt_34.
- **egu_125** ("To/at/in/into") → gộp vào **gt_35** ("Giới từ chỉ chuyển động: to, into,
  across"). Cả 5 usage trùng nguyên văn 60.5–60.9 → không thêm usage mới. Đã thêm
  `moreTopics: ["Giới từ"]` cho gt_35 (tương tự lý do trên).
- **egu_127** ("By — cách thức, phương tiện...") → gộp vào **egu_126** ("Cụm cố định với
  on, in, at, by"). Cả 5 usage trùng nguyên văn 61.5–61.9 → không thêm usage mới. Đã thêm
  "Giới từ" vào `moreTopics` của egu_126 (vốn đã có "Nâng cao · Giới từ") → thành
  `["Nâng cao · Giới từ", "Giới từ"]`.

### Phần 7 — V-ing và to V

- **kt_04** ("Danh động từ và phân từ hiện tại") → gộp vào **egu_52** ("Động từ + V-ing",
  cùng relatedTopic "Nâng cao · Danh động từ"). usage 4.1 trùng khái niệm với 65.7 (chức
  năng V-ing), 4.2+4.3 là bảng động từ + V-ing gần như trùng y hệt danh sách động từ ở
  usage 65.6 của egu_52 (admit, avoid, enjoy, finish, suggest, tolerate...) → không thêm
  usage mới (một vài động từ thừa như "feel like", "be busy", "have difficulty" đã có ở
  egu_59/egu_62 — xem phần gộp egu_62 bên dưới).
- **kt_05** ("Động từ nguyên mẫu có to và không to") → gộp vào **egu_53** ("Động từ + to V
  và động từ + V", cùng relatedTopic "Nâng cao · Động từ nguyên mẫu"). Toàn bộ các bảng
  động từ (5.2–5.5) trùng gần như nguyên văn với bảng tra 66.4/66.8/66.13 đã có sẵn trong
  egu_53; usage 5.1 trùng khái niệm với 66.12; usage 5.6 (động từ đổi nghĩa to-V/V-ing) đã
  được bao phủ bởi các group "Remember, regret, go on" / "Try, need, help, like" của
  **egu_55** → không thêm usage mới.
- **egu_54** ("Verb + (object) + to...") → gộp vào **egu_53**. Cả 4 usage trùng nguyên văn
  66.5, 66.6, 66.7, 66.9 đã có sẵn → không thêm usage mới.
- **egu_57** ("Verb + -ing hoặc to (3)") — tách theo từng usage vì mỗi usage trùng một bài
  đích khác nhau, tất cả đều trùng nguyên văn: 57.1 → **egu_52** (65.2), 57.2 → **egu_55**
  (67.8), 57.3 và 57.4 → **egu_58** (68.5, 68.6). Không thêm usage mới ở cả 3 bài đích.
- **egu_61** ("Verb + preposition + -ing") → gộp vào **egu_59** ("Giới từ và cụm từ +
  V-ing"). usage 61.1 trùng nguyên văn 69.4 (bỏ qua). usage 61.2 ("Động từ + object + giới
  từ + V-ing", vd congratulate...on, accuse...of) là mở rộng tự nhiên của group "Giới từ +
  V-ing" chưa có trong egu_59 → đã thêm làm usage mới (code `69.10`, group **"Giới từ +
  V-ing"**).
- **egu_62** ("Expressions + -ing") → gộp vào **egu_59**. Cả 3 usage trùng nguyên văn
  69.6/69.7/69.8 → không thêm usage mới.
- **egu_65** ("To...(afraid to do) và preposition + -ing") → gộp vào **egu_64** ("Tính từ
  + to V"). Cả 3 usage trùng nguyên văn 70.5/70.6/70.7 → không thêm usage mới.
- **egu_66** ("See somebody do và see somebody doing") → gộp vào **egu_53**. Cả 2 usage
  trùng nguyên văn 66.10/66.11 → không thêm usage mới.

## B. Các bài GIỮ RIÊNG (thêm desc/level/focus)

Đây là 5 bài mang tính chất "bảng tổng hợp/tra cứu nhanh" gộp nhiều điểm ngữ pháp đã có
sẵn từng bài riêng, hoặc không trùng điểm nào đã biên tập — tôi **chủ động không gộp** vì
không chắc chắn nên gộp vào 1 bài đích duy nhất (một số trải rộng trên 2–4 bài đích khác
nhau), theo đúng nguyên tắc "ưu tiên không gộp nếu không chắc":

| id | title | desc | level | focus |
|---|---|---|---|---|
| ktB_05 | Các loại so sánh (Degrees of comparison) | Tổng hợp các kiểu so sánh: bằng, hơn, nhất, so sánh kép (lũy tiến/đồng tiến) và so sánh gấp bội trong một bảng công thức duy nhất. | B1 | — |
| kt_16 | Giới từ chỉ thời gian, vị trí, sự chuyển động, thể cách và cụm giới từ thông dụng | Tổng hợp giới từ chỉ thời gian, vị trí, sự chuyển động, cách thức và các cụm tính từ/động từ đi với giới từ thông dụng. | B1 | — |
| db2_12 | Danh động từ hay to-V; prefer/would rather/had better; nguyên mẫu chỉ mục đích | Tổng hợp động từ theo sau bởi V-ing hay to V, prefer/would rather/had better, và động từ nguyên mẫu chỉ mục đích. | B1 | — |
| egu_60 | Be/get used to something | Nói đã quen hoặc đang trở nên quen với điều gì (be/get used to + V-ing), phân biệt với used to do (thói quen trong quá khứ). | B1 | — |
| egu_67 | -ing clauses (Mệnh đề -ing) | Dùng mệnh đề -ing để rút gọn câu khi hai hành động xảy ra cùng lúc, hành động này xảy ra trước hành động kia, hoặc nêu lý do. | B2 | — |

Không gán `focus` cho cả 5 bài vì `relatedTopic` của chúng đều là `null` và không có
`moreTopics` → không có cơ sở đếm số câu luyện tập theo `topic_question_counts.json`.

`level` được ước lượng theo các bài cùng Phần đã biên tập: ktB_05/kt_16/db2_12 là bảng
tổng hợp/nâng cao hơn mức cơ bản (A1–A2) của các bài gốc tương ứng nhưng chưa tới mức cấu
trúc hiếm gặp → B1. egu_60 tương đương các bài "nâng cao" khác trong Phần 7 (đều B1).
egu_67 (mệnh đề -ing rút gọn) là cấu trúc nâng cao, nên theo quy tắc chung của đặc tả xếp
B2.

**Lưu ý đặc biệt về kt_16**: 2 usage cuối (16.4, 16.5) có `note` gốc nói rõ đây là ảnh chụp
bảng cụm từ bị cắt giữa chừng, dự kiến ghép nối với phần ảnh do "agent khác" xử lý — nội
dung này có vẻ là artefact còn sót từ một đợt quét ảnh trước, không phải lỗi của tôi tạo
ra. Tôi giữ nguyên, không sửa/xoá, nhưng Claude nên kiểm tra xem phần "ảnh tiếp theo" được
nhắc tới có nằm ở bài nào khác trong 183 bài hay không để tránh mất nội dung.

## C. Điểm cần Claude xem lại

1. **db2_04 usage 4.2** (enough/too) — tôi không gộp riêng usage này vào gt_32 vì cho rằng
   trùng ý với nội dung đã thêm từ egu_102 (54.8/54.9). Nếu Claude muốn giữ thêm ví dụ
   "too much work, too quick for the goalkeeper" của db2_04 thì cần thêm thủ công.
2. Nhiều bài bị gộp "100% trùng lặp, không thêm nội dung mới" (gt_31, ktB_06, egu_98,
   egu_99, egu_104, egu_107, egu_119-122/125/127, kt_04, kt_05, egu_54, egu_57, egu_62,
   egu_65, egu_66) — đã kiểm tra bằng so khớp nguyên văn (json diff) từng usage với các
   bài đã biên tập cùng Phần, không phải suy đoán cảm tính. Tuy nhiên nếu Claude muốn giữ
   lại một vài ví dụ khác biệt nhỏ (vd câu ví dụ khác nhau dùng cùng cấu trúc) thì có thể
   bổ sung thêm, hiện tại tôi ưu tiên tránh trùng lặp nội dung trong UI.
3. **kt_16 (16.4, 16.5)** — xem lưu ý ở mục B, nội dung gốc có dấu hiệu bị cắt giữa chừng.
