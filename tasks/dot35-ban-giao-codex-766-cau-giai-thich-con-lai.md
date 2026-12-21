# Đợt 35 — Bàn giao Codex: 766 câu Ngữ pháp còn thiếu giải thích chuẩn

Trạng thái: **Đã hoàn tất nội dung và kiểm tra, chưa commit/push** (chủ dự án yêu cầu dừng 3 agent nền của Đợt 33 đang viết dở, đóng
gói phần còn lại thành task riêng để Codex làm tiếp, thay vì Claude Code tiếp tục).

## Bối cảnh

Đợt 33 giao cho 4 agent nền viết lại giải thích chuẩn (field `e`) cho toàn bộ 3822 câu Ngữ pháp
trong `public/data/grammar.json`, theo định dạng lấy từ 2 tài liệu Google Docs chủ dự án gửi (xem
mẫu bên dưới). 4 agent lần đầu bị rate-limit giữa chừng, phần làm xong đã được khôi phục và gộp dần
qua nhiều commit (Đợt 33 giai đoạn 6a/6b/6c). Lần chạy tiếp theo (3 agent mới), chủ dự án yêu cầu
**dừng lại** (2026-12-21) để gói nốt phần còn thiếu giao Codex xử lý tiếp (có thể do giới hạn
request/5 giờ của Claude Code). Toàn bộ tiến độ các agent đã tính xong trước khi bị dừng **đã được
gộp vào `grammar.json` và commit** (giai đoạn 6c, +1490 câu) — không mất gì, chỉ còn đúng phần thật
sự chưa làm.

## Việc cần làm

Viết lại field `e` cho **766 câu còn lại** (tính đến commit `7fc07f9`) — xác định bằng điều kiện:

```python
import json
data = json.load(open('public/data/grammar.json'))
pending = [x for x in data if not x.get('e', '').startswith('Đáp án')]
```

(Mọi câu đã xong đều có `e` bắt đầu bằng `"Đáp án "` theo đúng mẫu mới — đây là cách lọc chính xác
nhất, không cần danh sách ID cứng vì commit tiếp theo có thể đổi thứ tự index.)

## Định dạng chuẩn (bắt buộc theo đúng, lấy từ tài liệu gốc chủ dự án gửi)

Mỗi câu phải có đủ 3 phần: **đáp án đúng** + **giải thích** (căn cứ vào dấu hiệu/quy tắc ngữ pháp cụ
thể trong câu, không nói chung chung) + **dịch nghĩa** câu đầy đủ. Hai ví dụ chuẩn, giữ nguyên văn
phong này:

> "The noise from the trains ___ me terribly last night." (đáp án B "annoyed")
> → `"Đáp án B. Giải thích: Câu chứa \"last night\" phải chia thì quá khứ đơn. Dịch: Tiếng ồn từ xe lửa tối qua thực sự đã làm phiền mình!"`

> "There ___ great changes in our village in the past few years." (đáp án A "have been")
> → `"Đáp án A. Giải thích: Căn cứ vào \"in the past few years\" - trong vòng vài năm qua, nên chia thì hiện tại hoàn thành. Theo cấu trúc There + V + N, động từ chia theo N; ở đây N là \"changes\" số nhiều nên động từ chia số nhiều. Dịch: Đã có những thay đổi lớn trong ngôi làng của chúng tôi trong vài năm qua."`

**Ràng buộc kỹ thuật quan trọng** (đã xác nhận qua code, không được bỏ qua):
- Field `e` được render trong `src/components/QuestionBody.tsx` bên trong `<div className="m">{q.e}</div>`.
  CSS `.m` trong `src/styles.css` **không có `white-space: pre-wrap`** → mọi ký tự xuống dòng `\n`
  sẽ KHÔNG hiển thị xuống dòng, chữ sẽ dính liền nhau rất khó đọc.
- Vì vậy chuỗi `e` mới **phải là 1 đoạn liền mạch, không chứa ký tự `\n`**, viết theo dạng câu văn
  xuôi: `"Đáp án [X]. Giải thích: [...]. Dịch: [...]."` — xem 2 ví dụ trên.
- Không bắt buộc máy móc dùng đúng chữ "Giải thích:"/"Dịch:" cho mọi câu — có thể dùng biến thể như
  "Căn cứ vào..." / "Tạm dịch:" như tài liệu gốc, miễn giữ đủ 3 phần (đáp án, lý do ngữ pháp cụ thể,
  bản dịch) và vẫn bắt đầu bằng `"Đáp án [X]"` (chữ hoa Đ, có khoảng trắng sau, theo đúng điều kiện
  lọc ở trên — để lần kiểm sau biết câu này đã xong).

## Quy tắc bắt buộc (từ `CLAUDE.md`, nhắc lại vì đây là việc sửa dữ liệu hàng loạt)
- **Không tự bịa** đáp án — chỉ viết lại phần giải thích/dịch cho field `e`, **không đổi** field `a`
  (đáp án đúng đã có sẵn, phải giữ nguyên) hay bất kỳ field nào khác (`q`, `o`, `t`, `id`...).
  Chỉ sửa `e`.
- Nếu một câu khó xác định rõ quy tắc ngữ pháp cụ thể (vd câu chỉ kiểm tra nghĩa từ vựng), vẫn phải
  viết đủ 3 phần nhưng phần "giải thích" có thể ngắn gọn hơn, không được bỏ trống hay bịa quy tắc
  sai.
- Sửa xong **bắt buộc chạy**: `python3 tools/check_data.py && npm run build` — phải PASS, tổng số
  câu Ngữ pháp vẫn là 3822 (không thêm/bớt/trùng id), chỉ field `e` đổi.
- Nên làm theo lô nhỏ (vài trăm câu) và lưu tiến độ thường xuyên, tránh mất việc nếu bị ngắt giữa
  chừng.

## Việc KHÔNG nằm trong phạm vi task này (đã làm/đang chờ riêng, đừng đụng vào)
- Không cần tách thêm nhóm "Nâng cao · Cấu trúc tổng hợp (hỗn hợp)" — đã xử lý xong ở Đợt 33 giai
  đoạn 4 (chỉ còn 24 câu thật sự không rõ ràng, giữ nguyên trong nhóm này).
- Không cần đụng vào `reading_p1-p4.json`, `QuestionBody.tsx` phần Đọc (đang có việc khác chạy song
  song, xem Đợt 34).
- Không cần làm phần "Viết chia 4 nút" hay "dịch transcript Nghe" (vẫn đang treo từ Đợt 33, chưa có
  ai nhận).

## Kết quả cần báo lại
- Số câu đã sửa, có còn sót câu nào không đạt điều kiện lọc (`e` không bắt đầu "Đáp án") không.
- Kết quả `check:data` + `build`.
- Không tự `git push` — để chủ dự án/Claude Code xem lại rồi mới đẩy lên.


## Kết quả Codex ngày 2026-12-21

- Đã viết lại đúng 766 trường `e`, còn 0 câu thiếu tiền tố `Đáp án `. Mỗi câu có đáp án, giải thích và bản dịch trên một đoạn liền mạch.
- Đối chiếu snapshot trước sửa xác nhận đủ 3822 câu, mọi trường ngoài `e` và toàn bộ khóa đáp án giữ nguyên.
- Bổ sung bản dịch còn thiếu, sử dụng và chỉnh lại các bản dịch/lời giải nguồn khi cần. Câu nguồn có lỗi được ghi rõ trong lời giải, không tự sửa `a`.
- Danh sách ID đã sửa và 27 câu nguồn cần rà nằm tại `tasks/dot35/qc.json`.
- `python3 tools/check_data.py` PASS. `npm run build` PASS.
- Kiểm tra Chromium 430×932 trên câu `g_adv_b26fbf33ac5a` ở màn xem lại xác nhận đủ ba phần, không tràn ngang.
- Chưa commit hoặc push.
