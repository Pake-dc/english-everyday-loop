# Đợt 39 — [P0] Thi thử: thiếu cấu phần đề thật, tỉ lệ đề thật thấp, khóa nút giữa giờ

Trạng thái: **Đã triển khai, kiểm tra PASS; chờ QC/deploy**

Nguồn: chủ dự án nhờ 1 agent khác rà soát độc lập, viết thành
`../BA_TONG_HOP_FIX_VA_NANG_CAP.md` (mục 2, nhóm P0). Claude Code (BA/QC) đã tự đọc lại code, xác
nhận đúng cả 3 lỗi dưới đây trước khi lên task (không chỉ tin nguyên văn tài liệu).

## FIX-01 — "Thi thử · Đầy đủ" (162 phút) thiếu Đọc P4, Nghe P4 và cả phần Từ vựng

**Xác nhận:** `src/data.ts:77-83`, hằng `FULL_SECTIONS`:
```js
const FULL_SECTIONS: MockConfig['sec'] = [
  ['g', 25, { g: 25 }],
  ['r', 35, { r1: 1, r2: 2, r3: 1 }],       // thiếu r4
  ['l', 40, { l1: 13, l2: 1, l3: 1 }],      // thiếu l4
  ['w', 50, { w1: 1, w2: 1, w3: 1, w4: 1 }],
  ['s', 12, { s1: 1, s2: 1, s3: 1, s4: 1 }],
  // không có mục nào cho v1-v4 (Từ vựng)
];
```
Đề Aptis thật có đủ Đọc P1-P4, Nghe P1-P4, và phần "Core" gồm Ngữ pháp + Từ vựng đi chung. Cấu hình
hiện tại của "Thi thử · Đầy đủ" và "Rút gọn" (dùng chung `FULL_SECTIONS`, lọc bỏ `s`) đều thiếu.

**Yêu cầu fix (AC):**
- Bổ sung `r4` vào mục `r` và `l4` vào mục `l` trong `FULL_SECTIONS`, với số lượng câu hợp lý theo
  tỉ lệ thời lượng phần Đọc/Nghe đang có (tham khảo `Aptis_ESOL_General_Candidate_Guide_2023.pdf` ở
  thư mục gốc dự án nếu cần số liệu chính xác về số câu mỗi part trong đề thật).
- Thêm 1 mục mới cho Từ vựng (`v1-v4`) vào `FULL_SECTIONS`, đặt tên "Core" gộp chung với Ngữ pháp
  nếu muốn khớp đúng cấu trúc đề thật (SA/BA cân nhắc UX: tách riêng dòng tiến trình "Core" hay vẫn
  để Ngữ pháp + Từ vựng là 2 dòng tiến trình như hiện tại — không bắt buộc đổi UI, chỉ bắt buộc có
  đủ nội dung câu hỏi).
- Cộng dồn lại tổng thời gian (`min`) của từng mục và tổng thời lượng "Thi thử · Đầy đủ"
  (label hiện ghi "162 phút") cho khớp với số liệu mới; cập nhật `MOCK_CONFIGS[].label` nếu đổi.
- Test: chạy thử "Thi thử · Đầy đủ", xác nhận đủ 4 Part Đọc, đủ 4 Part Nghe, có câu Từ vựng, đồng hồ
  tổng khớp label hiển thị.
- `check:data` + `build` PASS; không đổi cấu trúc dữ liệu `public/data/*.json`, chỉ đổi cấu hình lấy
  đề trong `data.ts`.

## FIX-02 — Thi thử mặc định chỉ lấy 30% câu từ đề thật (70% tự soạn)

**Xác nhận:** `src/storage.ts:17,33` mặc định `ratio: 30`; `src/App.tsx:365-399` (`startMock`) gọi
`pickFromPool(own, real, count, state.ratio)` ở dòng 385 cho Ngữ pháp/Đọc/Nghe (Viết dùng riêng 1 bộ
đề thật đầy đủ nếu `mockId` là `full`/`short`, xem dòng 378-384 — Viết không bị ảnh hưởng, chỉ Ngữ
pháp/Đọc/Nghe/Từ vựng bị ảnh hưởng). Thanh trượt "Thực tế X% / Tự soạn (100-X)%" (`App.tsx:581-594`)
cho người dùng tự chỉnh tỉ lệ này, nhưng mặc định 30% là thấp — người thi lần đầu (chưa biết tính
năng này) sẽ làm bài thi thử với phần lớn câu không phải đề thật, dễ hiểu sai năng lực thật của mình.

**Yêu cầu fix (AC):** chọn 1 trong 2 hướng (bàn với chủ dự án nếu chưa rõ, xem phần "Cần quyết định"):
- **Hướng A (đơn giản hơn):** đổi `ratio` mặc định trong `storage.ts` lên mức ưu tiên đề thật nhiều
  hơn (vd 70-100%) cho người dùng mới; giữ nguyên thanh trượt để ai muốn trộn vẫn chỉnh được.
- **Hướng B (rõ ràng hơn về UX):** thêm 1 chế độ "Thi thử chuẩn" tách biệt, ép cứng 100% đề thật khi
  đủ nguồn (dùng `realItemCount`/`pickFromPool` với `ratio=100`), báo rõ khi thiếu thì mới bù bằng đề
  tự soạn kèm cảnh báo trên màn hình (không âm thầm trộn như hiện tại).
- Dù chọn hướng nào, **màn hình chọn mức Thi thử phải hiển thị rõ tỉ lệ đề thật/tự soạn đang áp
  dụng** trước khi bắt đầu, không để ẩn trong màn cấu hình riêng như hiện tại.
- Test: thi thử ở tỉ lệ mặc định mới, xác nhận số câu thực tế lấy từ đề thật tăng đúng như kỳ vọng
  (so với nguồn `real.length` từng phần, xem `loadPartData`).
- `check:data` + `build` PASS.

### Cần quyết định (BA hỏi lại chủ dự án trước khi Codex chọn hướng)
- Muốn giữ 1 luồng Thi thử duy nhất (đổi mặc định, hướng A) hay tách thêm 1 chế độ "chuẩn 100% đề
  thật" riêng biệt (hướng B, nhiều việc hơn nhưng rõ ràng hơn cho người học)?

## FIX-03 — Khóa nút "Tiếp theo"/"Nộp bài" giữa giờ Thi thử Viết & Nói nếu chưa nhập điểm AI

**Xác nhận:** `src/components/Runner.tsx:146-148`:
```js
const isExamTask = PART_FILE[it.t] === undefined && (partKind === 'w' || partKind === 's');
const hasScore = typeof it.a.score === 'number';
const blockNext = isExamTask && !hasScore;
```
Áp dụng bất kể `run.mock` true hay false. Trong khi làm bài Thi thử (đồng hồ đang chạy), muốn qua
câu Viết/Nói tiếp theo thì bắt buộc phải dừng lại, chụp ảnh gửi AI chấm, nhập điểm 0-50 ngay — không
đúng với điều kiện thi thật (thí sinh làm liên tục, chấm điểm là việc làm sau). `ResultView.tsx` đã
có sẵn trạng thái "Chờ nhập điểm AI" (dòng 99) cho việc nhập bù sau, nghĩa là luồng nhập điểm trễ đã
được tính đến ở màn Kết quả, chỉ cần bỏ chặn lúc đang làm bài Thi thử.

**Yêu cầu fix (AC):**
- Đổi điều kiện `blockNext` thành `isExamTask && !hasScore && !run.mock` (chỉ khóa khi **luyện tập**
  thường, không khóa khi `run.mock === true`).
- Khi `run.mock` và chưa có điểm, vẫn cho bấm "Tiếp theo"/"Nộp bài" bình thường; điểm sẽ hiện trạng
  thái "Chờ nhập điểm AI" ở màn Kết quả như cơ chế đã có sẵn.
- Test: bắt đầu 1 lượt Thi thử có Viết/Nói, đi hết các câu mà không nhập điểm AI nào, xác nhận không
  bị chặn ở bất kỳ câu nào, đến cuối bấm "Nộp bài" bình thường, màn Kết quả hiện đúng "Chờ nhập điểm
  AI" cho các câu đó; nhập điểm bù ở Kết quả vẫn lưu đúng.
- Xác nhận **không đổi hành vi ở luyện tập thường** (`run.mock` false) — vẫn khóa như cũ, vì luyện
  tập thường có mục đích ép nhập điểm ngay để tự đánh giá.
- `check:data` + `build` PASS.

## Kết quả cần báo lại
- Diff cụ thể từng fix, kèm số liệu trước/sau (vd tổng số câu/thời lượng Thi thử Đầy đủ mới).
- Ảnh chụp hoặc mô tả luồng test tay cho FIX-03 (đi hết 1 lượt Thi thử không nhập điểm giữa chừng).
- Không tự `git push`.


## Kết quả Codex

- FIX-01: Core chung 25 phút (25 g + 5 bộ v1–v4, tương đương 25 câu từ vựng), Đọc thêm r4, Nghe thêm 2 l4. Đầy đủ từ 52 lên 60 mục, vẫn 162 phút theo guide 2023; Rút gọn 56 mục, 150 phút. Từ vựng được chấm và hiển thị riêng trong kết quả, không cộng vào điểm bốn kỹ năng.
- FIX-02: chủ dự án chọn hướng B. Màn Thi thử có hai chế độ **Thi thử chuẩn / Thi thử trộn**. Chuẩn cố định 100% ưu tiên `real`, hiển thị tỷ lệ thực lấy và thông báo phải bù nguồn `own` trước giờ thi. Trộn giữ thanh tỷ lệ cũ. Kiểm thử Đầy đủ: chuẩn 23/60 mục real (38%), trộn ở 30% có 13/60. Giữ khóa lưu trữ, bổ sung thuộc tính tùy chọn `mockMode` để lưu chế độ và phục hồi phiên cũ.
- FIX-03: bỏ khóa chuyển tiếp khi `run.mock`, giữ khóa luyện tập. Chrome 430×932 đi qua đủ 60 mục, xác nhận Nộp bài, Viết/Nói ở trạng thái chờ điểm, lưu bù điểm Viết 37/50 trong lịch sử. Luyện tập Viết vẫn bị khóa khi chưa nhập điểm.
- Đồng hồ tổng tính thời gian còn lại trong phần hiện tại và các phần chưa làm, giữ khoảng bù 2 phút của Đọc/Viết theo quy ước trước.
- Báo cáo `dot39-41/browser.json` và `dot39-41/mixed-run.json`; check:data, build, 4 test hồi quy PASS.
