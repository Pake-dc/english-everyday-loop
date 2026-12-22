# Đợt 43 — [P1] Giải thích Ngữ pháp bị lặp câu y hệt (lỗi template từ Đợt 37)

Trạng thái: **Chờ Codex xử lý**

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
  nguyên văn từng lựa chọn, có "Giải thích:" và "Dịch:", 1 đoạn liền mạch không xuống dòng).
- Vì chỉ 44% số câu bị lỗi (1673/3822), có thể chỉ cần sửa đúng các câu đó (danh sách id lấy từ script
  trên), không cần viết lại toàn bộ 3.822 câu.
- Thêm assertion vào `tools/check_data.py` để chặn lỗi này tái diễn (cấm 2 câu con >15 ký tự giống hệt
  nhau trong cùng `e`).
- `check:data` + `build` PASS sau khi sửa.

## Kết quả cần báo lại
- Số câu đã sửa / tổng số câu cần sửa (1673).
- Không tự `git push`.
