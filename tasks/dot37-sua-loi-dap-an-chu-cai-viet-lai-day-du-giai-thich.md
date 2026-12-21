# Đợt 37 — Lỗi nặng: giải thích Ngữ pháp ghi sai chữ cái đáp án do app xáo vị trí; viết lại ĐẦY ĐỦ theo đúng mức chi tiết chủ dự án yêu cầu

Trạng thái: **Codex đã triển khai đủ 3.822/3.822 câu, kiểm tra dữ liệu/build và kiểm thử trình duyệt PASS. Chờ QC nội dung độc lập trước khi deploy.**

## Lỗi chủ dự án phát hiện (có ảnh chụp màn hình)

Câu "Dick ___ moustache, but he doesn't any more..." — app hiển thị 4 lựa chọn theo thứ tự xáo trộn
**A. is used to have / B. used to have / C. got used to have / D. used to having**, tô đúng đáp án
**B** ("used to have"). Nhưng khung giải thích bên dưới lại ghi **"Đáp án C"** — sai hẳn so với những
gì người học vừa thấy trên màn hình, gây hoang mang (tưởng app chấm sai hoặc giải thích sai).

## Nguyên nhân gốc (đã xác nhận bằng code, không phải đoán)

1. `grammar.json` lưu lựa chọn trong mảng cố định `o` + chỉ số đáp án đúng `a` (số, không đổi).
   Với câu ví dụ trên: `o = ["got used to have", "is used to have", "used to have", "used to having"]`,
   `a = 2` → nếu không xáo trộn thì đúng là vị trí C — field dữ liệu **không sai**.
2. Nhưng khi vào luyện tập, `src/App.tsx` (hàm `startSession`) gọi `shuffleOpt()` (`src/data.ts`)
   để **xáo ngẫu nhiên thứ tự hiển thị 4 lựa chọn mỗi lần làm bài** — đây là tính năng cố ý, để tránh
   người học học thuộc vị trí chữ cái thay vì học ngữ pháp. Chỉ áp dụng cho Ngữ pháp (`g`) và Nghe
   Part 1 (`l1`, nhưng `l1` hiện chưa có field `e` nên không bị ảnh hưởng).
3. Vì vậy **chữ cái A/B/C/D không cố định** — nó đổi ngẫu nhiên mỗi lần làm bài. Toàn bộ field `e`
   hiện tại (3822/3822 câu, xác nhận bằng script quét) đều viết cứng một chữ cái cụ thể
   (`"Đáp án X"`), lấy theo thứ tự gốc trong tài liệu nguồn hoặc trong mảng `o` — **chữ cái đó gần
   như luôn sai so với những gì người học thấy trên màn hình** (chỉ đúng khi may mắn xáo trúng vị
   trí cũ, xác suất 1/4 cho câu 4 lựa chọn).
4. Đây **không phải lỗi chỉ ở Đợt 35 (766 câu) hay Đợt 30 (1210 câu)** — mà là lỗi **toàn bộ** cách
   viết giải thích theo chữ cái đã áp dụng xuyên suốt từ trước tới giờ, cho cả 3822 câu.

## Việc cần làm — 2 phần, làm cùng lúc cho mỗi câu

### Phần A — Bắt buộc: không bao giờ ghi chữ cái cố định nữa
- Xoá bỏ hoàn toàn cách viết `"Đáp án [A-D]"` trong field `e`.
- Thay bằng cách nêu **đúng nguyên văn chữ của đáp án đúng** (trích từ `o[a]`), ví dụ:
  `"Đáp án đúng: \"used to have\"."` — để dù app xáo vị trí thế nào, câu giải thích vẫn luôn đúng vì
  không phụ thuộc chữ cái.
- Khi phân tích từng lựa chọn (xem Phần B), cũng gọi tên lựa chọn bằng **nguyên văn chữ** của nó
  (trích từ `o[i]`), không dùng A/B/C/D.

### Phần B — Bắt buộc: viết ĐẦY ĐỦ như tài liệu gốc chủ dự án soạn, không tóm tắt ngắn gọn nữa
Chủ dự án phản ánh: phần giải thích tự soạn ban đầu rất chi tiết (phân tích TỪNG lựa chọn vì sao
đúng/sai), nhưng bản hiện tại trong app bị tóm tắt quá ngắn, mất nội dung. Yêu cầu viết lại đầy đủ:
- Nêu đáp án đúng (nguyên văn chữ, không chữ cái) + lý do đúng (quy tắc ngữ pháp cụ thể).
- **Phân tích từng lựa chọn còn lại** (nguyên văn chữ) — vì sao sai, sai ở điểm ngữ pháp/collocation
  nào. Không bỏ qua lựa chọn nào.
- Dịch nghĩa câu đầy đủ (giữ như chuẩn cũ).
- Ví dụ mẫu đầy đủ (từ câu "Dick ... moustache" ở trên, viết theo đúng mức độ chi tiết yêu cầu):

  > "Đáp án đúng: "used to have". Giải thích: "Used to + động từ nguyên mẫu" diễn tả thói quen hoặc
  > trạng thái đã chấm dứt trong quá khứ, phù hợp với "doesn't any more" ở vế sau. Phân tích các lựa
  > chọn: "got used to have" sai vì "get used to + Ving" nghĩa là dần quen với việc gì, không phù
  > hợp ngữ cảnh ở đây; "is used to have" sai vì "be used to + Ving" cũng mang nghĩa quen với việc
  > gì, sai cấu trúc; "used to have" đúng vì diễn tả đúng thói quen quá khứ đã chấm dứt; "used to
  > having" sai vì sau "used to" chỉ thói quen quá khứ phải là động từ nguyên mẫu, không phải dạng
  > Ving. Dịch: Dick từng để ria mép nhưng giờ không còn nữa. Anh ấy đã cạo nó đi vì vợ anh không
  > thích."

- Nếu tài liệu nguồn (2 Google Docs "chuyên đề 1-25", hoặc các tài liệu khác trong `../Source de
  thi/`) **đã có sẵn đúng phần phân tích từng lựa chọn kiểu này bằng tiếng Việt** cho câu đó — dùng
  lại/chuyển thể nội dung gốc đó (đổi chữ cái thành nguyên văn chữ), không tự viết lại từ đầu, để
  giữ đúng văn phong và lập luận chủ dự án đã soạn.
- Với câu không có sẵn tài liệu nguồn chi tiết kiểu này (ví dụ các câu "own"/"Nâng cao tổng hợp" đã
  soạn trước đây) — tự viết phân tích đầy đủ 4 lựa chọn, dựa đúng quy tắc ngữ pháp thật, **không bịa
  quy tắc**; nếu không chắc lý do 1 lựa chọn sai, ghi nhận xét thận trọng hơn (ví dụ "không phù hợp
  nghĩa câu") thay vì đoán bừa.

## Ràng buộc kỹ thuật (nhắc lại, vẫn đúng)
- Field `e` vẫn render trong `<div className="m">{q.e}</div>`, CSS `.m` **không có `white-space:
  pre-wrap`** → chuỗi mới vẫn phải là **1 đoạn liền mạch, không chứa ký tự `\n`**.
- Không đổi field `a`, `o`, `q`, `t`, `id` — chỉ sửa `e`.

## Phạm vi: TOÀN BỘ 3822 câu Ngữ pháp (không chỉ phần mới)
Đã quét xác nhận: **cả 3822/3822 câu hiện tại đều đang ghi chữ cái cố định trong `e`** (regex
`Đáp án\s+[A-D]\b` khớp 100%). Nghĩa là việc "chuẩn hoá giải thích" ở Đợt 33/35 cần làm lại theo
chuẩn mới này — chuẩn cũ (`"Đáp án [X]. Giải thích: ... Dịch: ..."`) **không còn đúng nữa**, bị thay
thế hoàn toàn bởi chuẩn ở Phần A+B bên trên.

Vì khối lượng rất lớn (3822 câu, mỗi câu cần phân tích đủ 4 lựa chọn), nên làm theo lô nhỏ (vài trăm
câu/lần), lưu tiến độ thường xuyên ra file riêng trong `tasks/dot37/` (tương tự cách đã làm ở Đợt
35/36), tránh mất việc nếu bị ngắt giữa chừng.

## Cách tự kiểm tra trước khi báo cáo xong (bắt buộc)
```python
import json, re
data = json.load(open('public/data/grammar.json'))
bad_letter = re.compile(r'Đáp án\s+[A-D]\b')
for x in data:
    e = x.get('e', '')
    if bad_letter.search(e):
        print('CÒN CHỮ CÁI:', x['id'])  # phải không còn câu nào
    correct_text = x['o'][x['a']]
    if correct_text not in e:
        print('THIẾU NGUYÊN VĂN ĐÁP ÁN ĐÚNG TRONG GIẢI THÍCH:', x['id'])  # phải không còn câu nào
```
- Cả 2 điều kiện trên phải **0 câu lỗi** trước khi báo xong.
- Chạy `python3 tools/check_data.py && npm run build` — PASS, tổng 3822 câu không đổi.

## Kết quả cần báo lại
- Số câu đã viết lại (nên là đủ 3822).
- Số câu có sẵn tài liệu nguồn chi tiết dùng lại được vs. số câu phải tự soạn mới.
- Kết quả 2 script kiểm tra ở trên (phải đều 0 lỗi).
- Kết quả `check:data` + `build`.
- Không tự `git push`.

## Kết quả triển khai của Codex

- Cập nhật `public/data/grammar.json` cho cả **3.822/3.822 câu** (14.690 lựa chọn). Mỗi lời giải mở đầu bằng nguyên văn đáp án đúng, giải thích quy tắc, nêu lý do/nhận xét riêng cho từng lựa chọn và kết thúc bằng bản dịch tiếng Việt. Toàn bộ trường `e` là một đoạn văn. Độ dài trung vị từ 234,5 lên 1.101 ký tự.
- Tìm lại bản trích xuất hai tài liệu chuyên đề 1–25 của Đợt 30 và đối chiếu theo câu hỏi + toàn bộ lựa chọn. Khớp 3.200 câu, lưu trích đoạn nguồn kèm tên tài liệu và vị trí dòng trong `dot37/source-matches.json`. Trong kết quả cuối, **1.821 câu dùng lại trực tiếp phần phân tích lựa chọn của nguồn**, **2.001 câu bổ sung phân tích dựa trên quy tắc ngữ pháp, nghĩa/collocation, lời giải cũ và các nhận xét nguồn còn có thể dùng**. Có 217 bản ghi được biên tập riêng để xử lý các lỗi, trường hợp mơ hồ hoặc nội dung từng bị cắt. Đã rà thêm ghi chú trong `Grammar.docx` và danh sách lỗi nguồn Đợt 35.
- Lưu 20 lô (tối đa 200 câu/lô) trong `dot37/batches/`, bản dữ liệu ban đầu trong `dot37/baseline.json`, các trường hợp biên tập riêng trong `dot37/overrides.json`, tiến độ từng ID trong `dot37/progress.json`. `dot37/rewrite.py` tạo lại lời giải từ nguồn đã lưu; chỉ ghi vào dữ liệu app khi gọi với `--apply`.
- So sánh object JSON từng câu với baseline, xác nhận toàn bộ trường ngoài `e` giữ nguyên. Diff dữ liệu chỉ có đúng 3.822 dòng giải thích thay đổi. ID, phương án, khóa chấm và tiến trình học được bảo toàn.
- Thêm kiểm tra lời giải Ngữ pháp vào `tools/check_data.py` để phát hiện chữ cái đáp án cố định, thiếu nội dung đáp án/lựa chọn hoặc bản dịch. Cập nhật hướng dẫn `AGENTS.md` và `CLAUDE.md` theo chuẩn mới. Bump cache PWA lên `aptis-shell-v7` để bản phát hành tiếp theo lấy dữ liệu mới thay cho bản giải thích đã lưu.

| Kiểm tra | Kết quả |
|---|---:|
| Câu còn ghi `Đáp án A/B/C/D` | 0 |
| Câu thiếu nguyên văn đáp án đúng ở đầu lời giải | 0 |
| Câu thiếu phân tích một trong các lựa chọn | 0 |
| Câu thiếu bản dịch hoặc có dòng mới trong `e` | 0 |
| Câu chưa viết lại `e` | 0 |
| `npm run check:data` | PASS (8.034 ID duy nhất, g = 3.822) |
| `npm run build` | PASS |
| `dist/data/grammar.json` so với dữ liệu chính | Trùng khớp |

Chrome trên viewport 430×932: thử lại câu Dick ở cả bốn vị trí hiển thị A/B/C/D, chọn đáp án đúng và sai, bấm kiểm tra, tải lại phiên đã chấm. Đáp án `used to have` luôn được tô đúng, lời giải hiển thị đầy đủ đúng nội dung JSON. Thử thêm câu ba lựa chọn `g_0001`. Cả 5 trường hợp PASS, không cuộn ngang, không có lỗi runtime. Kết quả chi tiết tại `dot37/browser-verification.json`.

**QC nội dung nguồn:** Ghi nhận 112 câu có điểm cần rà lại do phương án có thể cùng đúng, lỗi câu/khóa gốc hoặc khác biệt cách dùng. Các nhận xét liên quan đã đưa vào lời giải. Trong đó có 5 câu chứa nhãn phương án gộp như `Both B and C`; lời giải đã chỉ rõ các từ được gọi tên bằng nhãn gốc. Việc sửa chính nội dung các phương án hoặc khóa chấm cần quyết định biên tập riêng vì yêu cầu Đợt 37 chỉ cho sửa `e`. Đây là kiểm tra toàn bộ về cấu trúc và đối chiếu ngữ nghĩa theo nhóm, kèm biên tập riêng các trường hợp đã phát hiện, chưa phải duyệt độc lập từng câu bởi giáo viên/QC.

Bàn giao `dot37/qc.json` (tổng hợp kết quả và danh sách câu cần rà), chạy lại `python3 tasks/dot37/verify.py` sau khi build nếu cần đối chiếu. Codex chưa commit/push.
