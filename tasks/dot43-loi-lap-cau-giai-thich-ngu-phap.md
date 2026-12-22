# Đợt 43 — [P1] Giải thích Ngữ pháp bị lặp câu y hệt + đổi sang 3 đoạn xuống hàng (toàn bộ 3.822 câu)

Trạng thái: **Chờ Codex xử lý — đã mở rộng phạm vi sau khi chủ dự án góp ý thêm (xem mục cập nhật
2026-12-22 bên dưới)**

Nguồn: chủ dự án chụp ảnh khi luyện tập, câu `g_0229` ("The cat jumped ___ the chair."), hỏi vì
sao giải thích lặp đi lặp lại. Claude Code (BA/QC) xác nhận đây là lỗi nội dung trên diện rộng, không
phải lỗi hiển thị.

## Mô tả lỗi

Đợt 37 (viết lại 3.822 câu giải thích Ngữ pháp để không ghi chữ cái đáp án cố định) dùng một mẫu câu
chung để giải thích vì sao từng lựa chọn sai: thay vì nêu lý do **riêng** cho lựa chọn đó sai, script
chỉ dán lại y hệt câu lý do của **đáp án đúng** vào phần phân tích của lựa chọn sai, dẫn đến 1 câu bị
lặp lại nguyên văn 2-3 lần trong cùng một đoạn giải thích (xem ảnh chụp, câu `g_0229`):

> Giải thích: Giới từ "onto" diễn tả chuyển động từ nơi khác nhảy lên bề mặt một vật (ghế).
> [...] "into": [...] khác cách kết hợp cần dùng để diễn đạt nghĩa của câu: **Giới từ "onto" diễn tả
> chuyển động từ nơi khác nhảy lên bề mặt một vật (ghế).** [...] "on": [...] khác cách kết hợp cần
> dùng để diễn đạt nghĩa của câu: **Giới từ "onto" diễn tả chuyển động từ nơi khác nhảy lên bề mặt
> một vật (ghế).** Dịch: [...]

**Xác nhận bằng script (không chỉ 1 câu):** quét toàn bộ `grammar.json`, đếm câu có ít nhất 1 câu con
(>15 ký tự) xuất hiện lặp lại y hệt trong cùng đoạn giải thích:

```
Tổng số câu bị lặp câu y hệt trong giải thích: 1673 / 3822 (44%)
```

Đây không phải lỗi sai đáp án/sai ngữ pháp (nội dung vẫn đúng), mà là lỗi **chất lượng văn bản**:
khó đọc, gây cảm giác máy móc, và với trường hợp 2 lựa chọn sai cùng lý do (vd 2 đáp án đều "hiện tại
đơn" như `g_0021`/`g_0022`) thì câu lý do bị dán y hệt 2 lần liên tiếp, không phân biệt được là đang
nói về lựa chọn nào.

## Yêu cầu fix (AC)

- Viết lại phần phân tích từng lựa chọn sai: nêu lý do **cụ thể cho lựa chọn đó** (vì sao dùng sai ở
  đây), không dán lại nguyên văn câu giải thích của đáp án đúng. Có thể diễn đạt ngắn gọn kiểu "X
  không phù hợp vì [lý do riêng]" thay vì lặp lại toàn bộ câu đã nói ở phần đầu.
- Không được có 2 câu con giống hệt nhau (>15 ký tự) trong cùng 1 giải thích — kể cả khi 2 lựa chọn
  sai có chung nguyên nhân (vd cùng sai thì), vẫn phải diễn đạt khác nhau hoặc gộp lại thành 1 câu
  chung thay vì lặp y hệt 2 lần.
- Giữ nguyên các yêu cầu cũ của Đợt 37 (không ghi chữ cái A/B/C/D, nêu nguyên văn đáp án đúng, có đủ
  nguyên văn từng lựa chọn).
- Thêm assertion vào `tools/check_data.py` để chặn lỗi này tái diễn (cấm 2 câu con >15 ký tự giống hệt
  nhau trong cùng `e`).
- `check:data` + `build` PASS sau khi sửa.

## Cập nhật 2026-12-22 — mở rộng phạm vi: xuống hàng theo 3 đoạn, áp dụng cho TOÀN BỘ 3.822 câu

Chủ dự án xem lại, góp ý thêm: hiện mọi câu giải thích (kể cả 2.149 câu không bị lỗi lặp) đều viết dồn
thành 1 đoạn liền mạch rất dài, khó đọc trên 1 hàng. Yêu cầu thêm — áp dụng cho **toàn bộ 3.822 câu**,
không chỉ 1.673 câu bị lặp:

- Đổi cấu trúc `e` thành **3 đoạn, cách nhau bằng `\n\n`** (xuống hàng kép giữa đoạn, KHÔNG xuống hàng
  cho từng lựa chọn riêng lẻ trong đoạn 2):
  1. `Đáp án đúng: "<nguyên văn đáp án>". Giải thích: <lý do đáp án đúng>.`
  2. `Phân tích từng lựa chọn: <lựa chọn 1>: <lý do riêng, không trùng câu ở đoạn 1/các lựa chọn khác>.
     <lựa chọn 2>: <lý do riêng>. ...` — viết liền các lựa chọn trong cùng 1 đoạn này.
  3. `Dịch: <bản dịch tiếng Việt của câu hỏi>.`
- Việc này **gộp chung** luôn phần sửa lỗi lặp câu ở trên — khi viết lại theo cấu trúc 3 đoạn mới,
  đồng thời phải đảm bảo không còn câu con lặp y hệt (yêu cầu ở mục trên vẫn áp dụng).
- Code hiển thị (`QuestionBody.tsx`) đã được Claude Code cập nhật sẵn để tách `e` theo `\n\n` thành
  các `<p>` riêng (dùng `className="why col"` để xếp dọc) — **không cần sửa code hiển thị**, chỉ cần
  Codex đổi nội dung `e` trong `grammar.json` theo đúng cấu trúc trên.
- `tools/check_data.py`: đổi assertion cũ (`"\n" not in e and "\r" not in e` — cấm xuống hàng) thành
  yêu cầu MỚI: `e` phải có đúng 2 lần `\n\n` (tách thành 3 đoạn không rỗng), đoạn 1 chứa "Giải thích:",
  đoạn 2 chứa "Phân tích từng lựa chọn:", đoạn 3 bắt đầu bằng "Dịch:"; vẫn giữ các assertion cũ (không
  chữ cái A/B/C/D, có nguyên văn đáp án + mọi lựa chọn) và thêm assertion chặn lặp câu nêu ở trên.
- Vì đây là đổi định dạng cho toàn bộ 3.822 câu (không chỉ 1.673 câu lỗi), đây là việc lớn — có thể
  chia nhiều đợt bàn giao, báo rõ tiến độ (bao nhiêu/3.822) mỗi lần.

## Kết quả cần báo lại
- Số câu đã sửa / tổng số câu cần sửa (toàn bộ 3.822, trong đó 1.673 câu vừa sửa lặp vừa đổi cấu trúc).
- Không tự `git push`.
