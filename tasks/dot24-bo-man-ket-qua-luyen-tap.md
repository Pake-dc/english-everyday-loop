# Dot 24 — Bỏ hẳn màn "Kết quả" (CEFR/điểm) khỏi luồng luyện tập

## Yêu cầu

> "sau khi bấm 'bài tập tiếp theo' thì lại ra màn hình này [ảnh: màn CEFR/Xem lại câu sai/Trang
> chủ], không cần màn hình này nữa. loại bỏ khỏi mọi thao tác. đi thẳng ra trang chủ, hay bài tập
> tiếp theo hoặc màn hình đổi luyện tập kĩ năng khác"

Trước đây (từ dot19), bấm xong 1 bài luyện tập Kỹ năng sẽ chuyển qua màn "Kết quả" tạm (thẻ CEFR
+ "Xem lại câu sai" + nút "Bài tập tiếp theo"/"Trang chủ") rồi mới đi tiếp. Màn này không cần
thiết với bài luyện tập (không phải Thi thử) — người dùng muốn bấm là đi thẳng luôn.

## Việc đã làm

- `src/App.tsx`: thêm `finishPractice()` — khi luyện tập (không phải Thi thử) làm xong câu cuối,
  **không** còn gọi `finishRun()` (hàm tạo màn Kết quả) nữa. Thay vào đó: đánh dấu chủ đề đã hoàn
  thành (✓, giữ nguyên hành vi cũ), rồi tìm chủ đề kế tiếp trong danh sách (`getNextTopic()`, tái
  dùng đúng logic đã có từ dot19) — có thì mở luôn chủ đề đó (hoặc màn "chọn phiên bản" nếu chủ
  đề đó có nhiều bản), không có thì quay về màn danh sách chủ đề đang đứng im phía sau (đã có sẵn,
  không cần điều hướng thêm).
- `src/components/Runner.tsx`: không đổi gì thêm — `handleNextSection` đã tách rẽ `run.mock` từ
  dot23, giờ route đúng sang `finishPractice` thay vì `finishRun`.
- `src/components/ResultView.tsx`: xoá hẳn prop `practiceNav` và toàn bộ phần hiển thị "Bài tập
  tiếp theo"/"Trang chủ"/chọn phiên bản — từ nay `ResultView` chỉ còn dùng cho Thi thử (luôn có
  nút "Xem tất cả kết quả" như cũ), dọn dẹp code chết vì không còn đường nào gọi tới nó cho luyện
  tập nữa.

## QC

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1608 id, không đổi dữ
  liệu).
- Test bằng Chrome headless (CDP): tự động làm hết 20 câu "Thì hiện tại đơn" rồi bấm "Bài tập
  tiếp theo" ở câu 20/20 — xác nhận chuyển thẳng sang chủ đề kế tiếp "Thì hiện tại tiếp diễn" ở
  Mục 1/20 **ngay lập tức**, không hề xuất hiện màn CEFR ở bất kỳ thời điểm nào trong suốt quá
  trình (kiểm tra `document.body.innerText.includes('Xếp hạng CEFR')` = false liên tục qua ~50
  lượt bấm, xuyên qua 3 chủ đề liên tiếp).

## Trạng thái

QC — chờ chủ dự án xem cảm nhận thật trên điện thoại.
