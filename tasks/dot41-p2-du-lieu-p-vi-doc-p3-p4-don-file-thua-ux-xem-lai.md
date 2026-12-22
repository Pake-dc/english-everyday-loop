# Đợt 41 — [P2] Bổ sung bản dịch Đọc P3/P4, rà nội dung, dọn file thừa, UX màn xem lại dài

Trạng thái: **Đã xử lý DATA-02 (Nghe P1), DATA-03, UI-01; bản dịch DATA-01 hoàn thành lô 13 bài. Nội dung 112 câu Ngữ pháp chờ kết luận QC.**

Nguồn: `../BA_TONG_HOP_FIX_VA_NANG_CAP.md` (mục 2, nhóm P2 + UI-01). Claude Code (BA/QC) đã kiểm tra
lại số liệu thật bằng script trước khi lên task (không chỉ tin số liệu nguyên văn trong tài liệu).

## DATA-01 — Thiếu bản dịch tiếng Việt (`p_vi`) cho phần lớn Đọc P3/P4

**Xác nhận (đếm lại trực tiếp, số liệu khớp tài liệu nguồn):**
- `reading_p3.json`: 56 bài, chỉ **6 bài có `p_vi`**, còn thiếu **50 bài**.
- `reading_p4.json`: 58 bài, chỉ **9 bài có `p_vi`**, còn thiếu **49 bài**.

**Yêu cầu fix (AC):**
- Bổ sung dần `p_vi` cho các bài còn thiếu, đồng bộ cách làm đã dùng cho Đọc P2/Nghe P1-P4 (dịch sát
  nghĩa, không bịa, giữ format đoạn văn như bản dịch đã có).
- Không bắt buộc làm 1 lần toàn bộ 99 bài — có thể chia đợt nếu khối lượng lớn, báo rõ tiến độ
  (bao nhiêu bài/tổng) mỗi lần bàn giao.
- `check:data` + `build` PASS sau mỗi đợt bổ sung.

## DATA-02 — Rà soát nội dung chuyên môn còn tồn đọng + thiếu giải thích Nghe P1

**Xác nhận:**
- Ngữ pháp: 112 câu Đợt 37 đã được Codex tự ghi nhận cần rà lại nội dung chuyên môn (không phải lỗi
  định dạng) — xem danh sách trong `tasks/dot37/qc.json` và mục "QC nội dung nguồn" ở cuối
  `tasks/dot37-sua-loi-dap-an-chu-cai-viet-lai-day-du-giai-thich.md`.
- `listening_p1.json`: 283 câu, chỉ **12 câu có field `e`** (giải thích), còn thiếu **271 câu** — tất
  cả đã có `script`/`script_vi` (transcript + dịch) nhưng chưa có phần giải thích riêng cho đáp án.

**Yêu cầu fix (AC):**
- Với 112 câu Ngữ pháp cần rà: đây là việc rà nội dung chuyên môn (đúng/sai về ngữ pháp-nghĩa), nên
  **ưu tiên chủ dự án hoặc người có chuyên môn tiếng Anh xem trực tiếp** danh sách trong `qc.json`
  trước, Codex chỉ sửa sau khi có kết luận rõ từng câu cần sửa gì (tránh đoán mò nội dung chuyên môn).
- Với 271 câu Nghe P1 thiếu `e`: bổ sung giải thích ngắn gọn cho đáp án đúng (vì sao đáp án đó đúng,
  dựa vào đoạn script nào) theo đúng chuẩn đã dùng cho 12 câu đã có sẵn — không bịa nội dung không có
  trong transcript gốc.
- `check:data` + `build` PASS.
- Ghi chú riêng: tài liệu nguồn gợi ý "bổ sung metadata nguồn/trạng thái xác minh từng câu" — đây là
  việc lớn hơn (đổi cấu trúc dữ liệu), cần bàn riêng với chủ dự án về việc có cần thiết không trước
  khi làm, không đưa vào phạm vi task này.

## DATA-03 — File dữ liệu thừa không dùng + rà audio khi mất mạng

**Xác nhận:**
- `public/data/listening_extra.json` tồn tại nhưng không có reference nào trong `src/` (đã `grep -rn
  "listening_extra" src/` không ra kết quả) — xác nhận là file thừa, an toàn để xóa.
- `public/sw.js` cố ý không cache audio (dòng 44 có ghi chú rõ lý do: audio quá lớn cho Cache
  Storage, stream trực tiếp) — đây là quyết định kỹ thuật có chủ đích, không phải lỗi, chỉ cần thêm
  UX báo lỗi rõ ràng hơn khi mất mạng lúc bấm nghe.

**Yêu cầu fix (AC):**
- Xóa `public/data/listening_extra.json`.
- Thêm thông báo UX rõ ràng trong `AudioPlayer` (`QuestionBody.tsx`) khi tải audio lỗi vì mất mạng
  (hiện tại cần xác nhận lại có thông báo gì chưa — nếu đã có `onError` xử lý, chỉ cần cải thiện nội
  dung thông báo cho dễ hiểu hơn, không cần viết lại từ đầu).
- Viết thêm unit test cho `scoring.ts`, đồng hồ đếm giờ trong `Runner.tsx`, và hàm khôi phục phiên
  đang làm dở (`restoreActiveSession` trong `storage.ts`) — dự án hiện chưa có bộ test tự động, cân
  nhắc phạm vi vừa đủ (không cần phủ 100%, ưu tiên các hàm tính điểm/thời gian dễ sai khi sửa code
  sau này).
- `check:data` + `build` PASS; nếu thêm test runner mới (vd Vitest), ghi rõ cách chạy vào `CLAUDE.md`.

## UI-01 — Màn dài khó cuộn, màn "Xem lại câu đã làm" chỉ đi từng câu một

**Xác nhận:** `src/components/Runner.tsx:279-303` — màn xem lại đáp án cũ chỉ có 2 nút "Câu trước"/
"Câu sau" đi từng câu 1, không có cách nhảy nhanh đến câu cụ thể khi bài có nhiều câu.

**Yêu cầu fix (AC):**
- Với bài có `run.i > 5` câu, thêm 1 thanh chọn nhanh số câu (vd dải số 1,2,3...) ở màn xem lại, bên
  cạnh 2 nút "Câu trước"/"Câu sau" hiện có (không thay thế, chỉ thêm lựa chọn nhanh hơn).
- Với các đoạn dịch/giải thích dài (Đọc P3/P4 có `p_vi`, Viết P4 nhiều nội dung) trên mobile, cân
  nhắc bọc trong `<details>` thu gọn mặc định, bấm để xem đầy đủ — áp dụng nhất quán với cách đã làm
  ở `details.ts` (transcript Nghe) nếu có class/pattern dùng lại được.
- Đây là cải thiện UX, không có đúng/sai tuyệt đối — làm sau cùng, ưu tiên thấp hơn các mục data ở
  trên; nếu thời gian hạn chế có thể bỏ qua đợt này.

## Kết quả cần báo lại
- Số liệu trước/sau cho từng mục DATA (bao nhiêu bài đã bổ sung `p_vi`/`e`, trên tổng bao nhiêu).
- Không tự `git push`.


## Kết quả Codex — lô DATA-01 và các mục còn lại

- DATA-01: bổ sung đủ bản dịch từng đoạn cho 10 bài P3 (6 → 16/56) và 3 bài P4 (9 → 12/58), tái sử dụng đoạn trùng nguyên văn giữa các phiên bản. Giữ nguyên nội dung tiếng Anh, câu hỏi và đáp án; còn 40 P3 + 46 P4 để tiếp tục các lô sau theo phạm vi chia đợt đã quy định. ID từng bài trong `dot41/data-progress.json`.
- DATA-02: bổ sung 271 lời giải Nghe P1, tổng 283/283. Phần 105 câu từ Word dùng lại giải thích/keyword nguồn đúng khóa; các câu còn lại trích đúng đoạn nghe có bằng chứng và bản dịch tương ứng. Phát hiện 10 hội thoại nguồn bị cắt sau lượt nói đầu, khôi phục nguyên văn từ `Listening - nhan biet thong tin.docx`, dịch và tạo lại 10 audio thường + 10 audio chậm cùng 20 bộ mốc từ bằng `tools/gen_audio.py`. Các file đã kiểm tra ffprobe. Có một câu khóa trái transcript và hai câu đại từ không khớp, ghi chú trong lời giải, xem `dot41/listening-review.json`. Không đổi khóa chấm. 112 câu Ngữ pháp giữ nguyên, chờ kết luận chuyên môn từng câu như AC.
- DATA-03: đã xóa `listening_extra.json` khỏi dữ liệu phát hành (git vẫn lưu nguồn cũ), cải thiện thông báo kết nối audio, cập nhật cache v8. Thêm 4 test hồi quy cho cấu hình đề, chấm, đồng hồ/khôi phục phiên (`npm run test:regression`).
- UI-01: thêm chọn nhanh số câu ở cả màn xem lại trong phần và kết quả câu sai khi có trên 5 mục. Thu gọn bản dịch P3/P4 bằng details.
- Kiểm tra dữ liệu và build PASS, 8.034 ID duy nhất. Kiểm thử trình duyệt 430×932 và audio PASS; chưa kiểm thử iPhone vật lý.
