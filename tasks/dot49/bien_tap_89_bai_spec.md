# Đợt 49c — Biên tập nốt 89 bài Kiến thức còn lại + tìm chỗ ghép hợp lý

## 0. Bối cảnh

Chủ dự án gửi 1 bản zip đã biên tập lại 94/183 bài Kiến thức (thêm `desc`, `level`, `focus`,
`moreTopics`, gộp bài gần giống nhau bằng cơ chế `group` tab). Đã áp dụng xong, deploy thành công.
Còn lại **89 bài chưa được biên tập** (không có field `desc`) — chủ dự án yêu cầu "làm hết giúp tôi,
rồi tìm nội dung phù hợp mà ghép vào phần nào cho hợp lý".

File hiện tại (đã merge, đang chạy thật): `public/data/grammar_theory.json` — ĐỌC TOÀN BỘ file này để
có ngữ cảnh đầy đủ (cả 94 bài đã biên tập lẫn 89 bài chưa biên tập), nhưng **CHỈ được phép sinh ra
JSON kết quả cho đúng danh sách `id` được giao ở mục 3** — KHÔNG ghi đè trực tiếp vào
`public/data/grammar_theory.json` (Claude sẽ tự gộp kết quả của các agent lại một thể, tránh xung đột
khi nhiều agent chạy song song).

## 1. Hai việc cần làm cho MỖI bài trong danh sách được giao

### Việc A — Tìm chỗ ghép hợp lý (làm trước)

Đọc kỹ toàn bộ các bài ĐÃ ĐƯỢC BIÊN TẬP (có field `desc`) thuộc **cùng Phần mới** (field `part`) với
bài bạn đang xử lý. Nếu phát hiện bài đang xử lý dạy **cùng một điểm ngữ pháp** với 1 bài đã biên tập
(ví dụ: bài "Câu điều kiện loại 1" trùng với bài đã biên tập "Câu điều kiện loại 0 và loại 1"; bài
"Thì hiện tại hoàn thành" trùng với bài đã biên tập cùng tên) → **GỘP** bài đang xử lý vào bài đã biên
tập đó, theo đúng cơ chế đã dùng cho các bài khác trong zip:
- Thêm các `usages` của bài đang xử lý vào CUỐI mảng `usages` của bài đích (bài đã biên tập), mỗi
  usage được gán thêm field `group` (tên ngắn gọn, vd "Nâng cao: ...", "Trường hợp đặc biệt", v.v. —
  xem cách các bài khác trong file đặt tên `group` để viết theo đúng văn phong).
- Nếu usages của bài đích CHƯA có field `group` (vì trước giờ chỉ có 1 loại), phải gán `group` cho cả
  usages cũ của bài đích (vd "Cơ bản") để tránh lẫn lộn.
- Nếu bài bị gộp có `relatedTopic` khác với `relatedTopic` của bài đích, thêm giá trị đó vào mảng
  `moreTopics` của bài đích (tạo mới nếu bài đích chưa có `moreTopics`), để không mất nút "Luyện tập"
  — nhưng chỉ thêm nếu giá trị đó THỰC SỰ tồn tại trong `public/data/grammar.json` (trường `t` của các
  câu hỏi còn hiệu lực — có thể dò nhanh bằng
  `python3 -c "import json; g=json.load(open('public/data/grammar.json',encoding='utf-8')); print(sorted({q['t'] for q in g}))" | grep -i "<từ khóa>"`).
- KHÔNG xoá nội dung, chỉ di chuyển. Ghi lại trong báo cáo: gộp id nào vào id nào, vì sao.
- CHỈ gộp khi THỰC SỰ chắc chắn là cùng 1 điểm ngữ pháp — nếu chỉ "có liên quan" nhưng là điểm khác
  (vd "Will/Shall" và "Be going to" là 2 điểm riêng dù cùng nói về tương lai) thì KHÔNG gộp, để riêng
  và biên tập theo Việc B.
- **Ưu tiên KHÔNG gộp nếu không chắc** — gộp sai sẽ khó phát hiện hơn là để riêng rồi biên tập sau.

### Việc B — Biên tập các bài KHÔNG gộp được (hoặc đã là bài đích sau khi gộp)

Với mỗi bài còn đứng riêng (không bị gộp vào bài khác), thêm 3 field theo đúng style các bài đã biên
tập khác trong cùng file (field optional, xem định nghĩa Lesson trong `src/components/GrammarTheory.tsx`):

1. **`desc`** (string, 1 câu ngắn) — nói bài này dùng để làm gì, dựa ĐÚNG vào nội dung `usages` đã có
   sẵn của chính bài đó (không bịa thêm quy tắc ngữ pháp mới không có trong `usages`). Xem ví dụ văn
   phong trong file: `"Gọi đúng người hoặc vật ở đầu câu (I, he, she) và sau động từ, giới từ (me, him, her)."`,
   `"Thêm -s/-es đúng cách và nhớ các danh từ đặc biệt."`.
2. **`level`** (một trong `"A1–A2"`, `"B1"`, `"B2"`) — ước lượng theo độ khó, tham khảo cách các bài đã
   biên tập trong CÙNG Phần đã được gán level nào (vd nếu các bài cơ bản của Phần 3 là "A1–A2" và các
   bài thì hoàn thành/phối thì là "B2", hãy theo đúng mức tương ứng). Quy tắc chung tham khảo thêm:
   - A1–A2: cấu trúc rất cơ bản (to be, there is/are, thì hiện tại đơn/tiếp diễn, quá khứ đơn, mạo từ
     cơ bản, lượng từ cơ bản).
   - B1: đa số ngữ pháp trung cấp (các thì còn lại, động từ khuyết thiếu, so sánh, câu điều kiện 0/1/2,
     bị động cơ bản, giới từ, liên từ cơ bản, V-ing/to V cơ bản).
   - B2: cấu trúc nâng cao (thì hoàn thành tiếp diễn, phối thì, câu điều kiện 3/hỗn hợp, bị động nâng
     cao, mệnh đề quan hệ nâng cao, mệnh đề rút gọn, đảo ngữ, giả định, cấu trúc hiếm gặp).
3. **`focus`** (boolean, CHỈ `true` khi có cơ sở khách quan, không phải cảm tính) — mở file
   `tasks/dot49/topic_question_counts.json` (đã tính sẵn: số câu luyện tập hiện có theo từng tên chủ
   đề `relatedTopic`/`moreTopics`). Nếu TỔNG số câu của `relatedTopic` + tất cả `moreTopics` của bài đó
   (chỉ cộng nếu tên chủ đề có trong file này) **>= 100**, gán `focus: true`. Nếu không rõ/không đủ dữ
   liệu, KHÔNG gán field này (bỏ qua, không viết `focus: false`).

KHÔNG sửa `id`, `usages` (nội dung gốc), `relatedTopic` của các bài KHÔNG bị gộp — chỉ thêm 3 field
trên. Không thêm `moreTopics` cho bài không bị gộp trừ khi Việc A đã yêu cầu.

## 2. File tham khảo

- `public/data/grammar_theory.json` — đọc toàn bộ để có ngữ cảnh 94 bài mẫu + 89 bài cần biên tập.
- `tasks/dot49/topic_question_counts.json` — số câu luyện tập theo tên chủ đề, dùng để tính `focus`.
- `public/data/grammar.json` — tra cứu tên chủ đề (`t`) thật khi cần kiểm tra `moreTopics` hợp lệ.
- `src/components/GrammarTheory.tsx` — xem định nghĩa kiểu `Lesson` và cách hiển thị `group`/`desc`/
  `level`/`focus`/`moreTopics` để hiểu đúng ý nghĩa từng field trước khi viết.
- `tools/check_data.py` (hàm `check_grammar_theory`) — quy tắc hợp lệ bắt buộc (id/part/title không
  trống, `relatedTopic` phải khớp đúng 1 chủ đề thật hoặc `null`, mỗi `usage.code` duy nhất trong 1
  bài, bảng `rule_table`/`pattern_table` đủ số ô theo cột).

## 3. Danh sách `id` được giao theo từng agent (xem lệnh giao việc riêng của từng agent)

## 4. Định dạng file kết quả — ghi vào `tasks/dot49/<tên file được giao>.json`

Một mảng JSON các **lesson object ĐẦY ĐỦ** (không phải patch/diff):
- Với bài KHÔNG bị gộp: lesson object y hệt bản gốc trong `grammar_theory.json`, cộng thêm
  `desc`/`level`/(`focus` nếu có).
- Với bài LÀ ĐÍCH của 1 lần gộp: lesson object đầy đủ của bài đích, với `usages` đã nối thêm usages
  của (các) bài bị gộp (đã gán `group` cho tất cả usages, kể cả usages cũ), và `moreTopics` đã cập
  nhật nếu cần.
- Với bài BỊ GỘP vào bài khác (không còn đứng riêng): KHÔNG đưa vào mảng kết quả (đã nằm trong bài
  đích rồi). Liệt kê rõ các id này trong báo cáo.

Kèm 1 file báo cáo `tasks/dot49/bao_cao_bien_tap_<tên>.md`: liệt kê mọi quyết định gộp (id nào ghép
vào id nào, lý do), mọi `level`/`focus` đã gán và căn cứ, và bất kỳ điểm nào không chắc chắn cần Claude
xem lại.

## 5. Kiểm tra trước khi báo cáo xong

- Validate JSON hợp lệ bằng `python3 -c "import json; json.load(open('<file>.json', encoding='utf-8'))"`.
- Tự đối chiếu: không trùng `id` trong file kết quả của chính mình; mọi `relatedTopic`/`moreTopics` đều
  là chuỗi có thật trong `grammar.json` (hoặc `null`).
- KHÔNG sửa `public/data/grammar_theory.json`, KHÔNG git add/commit/push, KHÔNG sửa file nào ngoài
  `tasks/dot49/`.
