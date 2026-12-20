# Đợt 28 — Ghép kho câu hỏi Ngữ pháp mới của Codex + nâng cấp màn danh sách

> Claude Code code trực tiếp (Codex đang lỗi, tiếp tục ngoại lệ như đợt 25-27).

## 1. Yêu cầu chủ dự án (nguyên văn, tóm tắt)
1. "có cập nhật bài tập mới của phần ngữ pháp, tìm đúng nhóm phù hợp rồi ghép vào bài tập hiện có" —
   chủ dự án cho biết Codex báo đã cập nhật thẳng vào
   `aptis-grammar-app/public/data/grammar.json`, nhờ kiểm tra lại và ghép đúng nhóm.
2. "sau đó nâng cấp nhóm bài tập ngữ pháp hiện có" — sau khi xác nhận dữ liệu ổn, hỏi lại chủ dự án
   cụ thể muốn nâng cấp điểm gì (xem mục 2.2) — chọn: **chia màn hình "Ngữ pháp" thành 2 khu Cơ
   bản / Nâng cao**.
3. "sau khi làm xong thì deploy giúp tôi".

## 2. Đã làm

### 2.1 Kiểm tra dữ liệu Codex đã ghép vào `grammar.json`
- Không tìm thấy file nguồn ngữ pháp mới nào trong `Source de thi/` (file `Grammar.docx` gốc không
  đổi từ 8/12) — hỏi lại chủ dự án, xác nhận Codex ghi thẳng vào `grammar.json` (không qua file
  nguồn trung gian).
- Kiểm tra `grammar.json`: tăng từ **598 → 2.612 câu** (thêm 2.014 câu), tất cả `status: "ready"`,
  `source: "own"`.
- Dữ liệu được tổ chức thành **139 chủ đề** (tăng từ 29): 29 chủ đề cơ bản gốc (không đổi) + 110
  chủ đề mới đặt tên `"Nâng cao · <điểm ngữ pháp> · Bộ N"` (vd "Nâng cao · Cụm động từ · Bộ 1"…"Bộ
  19"), mỗi bộ ~16-20 câu, phủ gần như toàn bộ điểm ngữ pháp APTIS (thì, mệnh đề quan hệ, câu bị
  động, câu điều kiện, đảo ngữ, câu hỏi đuôi, danh động từ, động từ nguyên mẫu, hòa hợp chủ-vị...).
- **Không cần sửa code để "ghép nhóm"**: `getTopicsRaw('g')` trong `src/data.ts` đã tự động nhóm mọi
  câu hỏi theo trường `t` (tiêu đề) có sẵn trong JSON — 110 chủ đề mới tự động xuất hiện thành bài
  luyện ngay khi có trong file, không đụng code. Đã xác nhận thứ tự xuất hiện trong JSON đã đúng ý
  (29 chủ đề cơ bản trước, rồi tới "Nâng cao" theo từng điểm ngữ pháp liền kề nhau, không bị xáo
  trộn/phân mảnh).
- `python3 tools/check_data.py`: **OK, 4.607 id duy nhất**, không trùng lặp (`g=2612`, các phần
  khác giữ nguyên).

### 2.2 Nâng cấp màn danh sách "Ngữ pháp" — tách 2 khu Cơ bản / Nâng cao
Hỏi lại chủ dự án ý "nâng cấp" cụ thể là gì (vì màn trước đó chỉ là 1 danh sách thẳng từ trên xuống,
139 mục sẽ rất dài khó cuộn) — chủ dự án chọn phương án tách 2 khu bằng tiêu đề nhỏ (so với phương
án thêm ô tìm kiếm).
- `src/App.tsx` (màn danh sách chủ đề của 1 Part): thêm tiêu đề `<h2>Cơ bản</h2>` /
  `<h2>Nâng cao</h2>` chèn tự động dựa theo thứ tự có sẵn trong mảng `topics` (chỉ áp dụng cho
  `part === 'g'`, các phần khác không đổi) — không cần sắp xếp lại dữ liệu vì thứ tự JSON đã đúng.
- Rút gọn tên hiển thị trên từng thẻ trong khu Nâng cao: bỏ tiền tố lặp lại "Nâng cao · " (vì đã có
  tiêu đề khu "NÂNG CAO" phía trên), chỉ còn vd "Cụm động từ · Bộ 1" thay vì "Nâng cao · Cụm động từ
  · Bộ 1" — gọn hơn, đỡ lặp chữ.
- Không đổi logic chọn bài (`startTopicSession`), không đổi `MOCK_CONFIGS`/"Luyện trộn ngẫu nhiên"
  (`pickFromPool`) — cả 2 đều lấy ngẫu nhiên từ toàn bộ pool nên tự động hưởng lợi từ kho câu hỏi
  lớn hơn mà không cần sửa gì.

## 3. Kiểm tra trước khi deploy
- `npx tsc --noEmit`: PASS.
- `npm run build`: PASS (41 module, không đổi số module vì không thêm file mới).
- `python3 tools/check_data.py`: PASS — 4.607 id duy nhất.
- Test bằng Chrome headless (CDP), cả giao diện sáng và tối:
  - Vào "Ngữ pháp" → đúng 2 tiêu đề "Cơ bản" (đầu danh sách) và "Nâng cao" (đúng vị trí chuyển từ
    chủ đề cơ bản sang chủ đề có tiền tố "Nâng cao ·").
  - Bấm vào 1 chủ đề Nâng cao (vd "Trật tự tính từ · Bộ 4") → vào đúng màn luyện tập, hiện đúng số
    câu (16 câu), câu hỏi/đáp án hiển thị đúng định dạng trắc nghiệm quen thuộc.
  - Giao diện tối: tiêu đề + thẻ chủ đề vẫn rõ ràng, không lỗi màu.
  - Không có lỗi console nào trong toàn bộ quá trình test.

## 4. Chưa làm (ngoài phạm vi lần này)
- Nghĩa/giải thích (`e`) của 2.014 câu mới là do Codex soạn — chưa được chủ dự án rà lại nội dung
  chuyên môn (đúng ngữ pháp, đúng đáp án) trong lần này, chỉ kiểm tra tính toàn vẹn dữ liệu
  (JSON hợp lệ, id không trùng, đủ 4 đáp án, nhóm đúng chủ đề).
