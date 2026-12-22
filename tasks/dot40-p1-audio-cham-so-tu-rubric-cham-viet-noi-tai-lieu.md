# Đợt 40 — [P1] Đồng hồ audio "Chậm" sai, số từ Email 1 sai, rubric chấm & tài liệu lỗi thời

Trạng thái: **Đã triển khai, kiểm tra PASS; chờ QC/deploy**

Nguồn: `../BA_TONG_HOP_FIX_VA_NANG_CAP.md` (mục 2, nhóm P1). Claude Code (BA/QC) đã đọc lại code xác
nhận từng điểm trước khi lên task.

## FIX-04 — Đồng hồ audio hiển thị sai thời lượng khi bật "Chậm · rõ hơn" (nếu bài có file `_slow.m4a` riêng)

**Xác nhận:** `src/audio.ts:156-160` — khi bài có sẵn file đọc chậm thật (`*_slow.m4a`, sinh bằng
`tools/gen_audio.py`, không phải tua bằng `playbackRate`), code set `el.playbackRate = usingSlowFile
? 1 : rate` — tức phát đúng tốc độ thật, `currentTime`/`duration` của thẻ `<audio>` đã là giây thực.
Nhưng `src/components/QuestionBody.tsx:153,254,256` (`AudioPlayer`) luôn tính `rate = slow ? 0.75 :
1` rồi hiển thị `mmss(pos / rate)` và `mmss(dur / rate)` — chia thêm 1 lần nữa cho 0.75, làm thời
lượng hiển thị bị **phóng to thêm ~33%** so với thực tế mỗi khi bài đã có file `_slow.m4a` riêng
(chỉ đúng cho trường hợp fallback tua bằng `playbackRate` khi bài chưa có file chậm riêng).

**Yêu cầu fix (AC):**
- Phân biệt 2 trường hợp khi hiển thị `pos`/`dur` trong `AudioPlayer`: nếu đang phát file `_slow.m4a`
  thật (tốc độ phát = 1, giây thực), hiển thị `mmss(pos)`/`mmss(dur)` trực tiếp; chỉ chia cho `rate`
  khi thực sự đang tua bằng `playbackRate` (trường hợp bài chưa có file chậm riêng, fallback).
- Cách làm gợi ý: `audio.ts` đã biết biến `usingSlowFile` (dòng ~156) — cần truyền thông tin này ra
  ngoài (callback `onTick` hoặc state) để `QuestionBody.tsx` biết lúc nào chia cho `rate`, lúc nào
  không, thay vì tự suy luận lại từ `slow`.
- Test: mở 1 bài Nghe đã có file `_slow.m4a` (hầu hết Part 1/4, theo chuẩn `tools/gen_audio.py` ghi
  trong `CLAUDE.md`), bật "Chậm", xác nhận thời lượng hiển thị khớp với thời lượng thật của file (vd
  dùng `ffprobe` đối chiếu). Test thêm 1 bài (nếu còn) chưa có file chậm riêng để xác nhận fallback
  tua bằng `playbackRate` vẫn hiển thị đúng như trước (không hồi quy).
- `check:data` + `build` PASS.

## FIX-05 — Nhãn số từ Email 1 (Viết Part 4) ghi sai "khoảng 50 từ", chuẩn thật là 40-50 từ

**Xác nhận:** `src/scoring.ts:130` ghi `['Email 1 · gửi bạn', 'khoảng 50 từ']`. Theo tài liệu chuẩn
của dự án `../APTIS_Writing_Spec.md` (dòng 29, 45, 201, 216), yêu cầu thật là **40-50 từ**.

**Yêu cầu fix (AC):**
- Đổi nhãn thành `'40-50 từ'` tại `src/scoring.ts` hàm `fields()`.
- Theo đúng mục 1 trong bảng việc cần làm của `APTIS_Writing_Spec.md` (dòng 45): cân nhắc thêm cảnh
  báo nhẹ khi bài làm trong `WritingClubPractice.tsx`/màn đếm từ vượt quá 50 từ (không bắt buộc chặn
  nộp bài, chỉ nhắc).
- Rà thêm các chỗ khác trong code có ghi cứng số từ Part 4 (`grep -n "50 từ\|khoảng 50"`) để đồng bộ
  nếu có lặp lại ở nơi khác.
- `check:data` + `build` PASS.

## FIX-06 — Rubric chấm AI chưa đủ chi tiết; rà lại các chỗ đã/chưa có disclaimer "ước tính"

**Xác nhận:** `src/components/QuestionBody.tsx:1145-1148` (`aiHint`) — prompt gửi AI hiện chỉ ghi
chung chung "chấm theo đúng tiêu chí Aptis", không liệt kê rubric cụ thể (Viết: hoàn thành yêu cầu đề
bài, văn phong thân mật/trang trọng, ngữ pháp, từ vựng, mạch lạc; Nói: thêm phát âm & độ trôi chảy).
**Lưu ý đã kiểm tra:** app **đã có sẵn một số disclaimer "ước tính"** rải rác (`ResultView.tsx:53`
"CEFR Level (ước tính)", `App.tsx:798,851` phần giải thích cách tính điểm) — không phải thiếu hoàn
toàn như mô tả ban đầu, nhưng rải rác chưa thống nhất, Codex rà lại xem đã đủ rõ ở mọi màn liên quan
(đặc biệt ngay cạnh ô nhập điểm AI, nơi người dùng dễ tưởng điểm AI trả về là điểm thi thật) chưa.

**Yêu cầu fix (AC):**
- Cập nhật `aiHint` trong `QuestionBody.tsx` theo rubric chi tiết hơn, bám theo
  `Aptis_ESOL_General_Candidate_Guide_2023.pdf` (thư mục gốc dự án): Viết nêu rõ tiêu chí (hoàn thành
  yêu cầu/register/ngữ pháp/từ vựng/mạch lạc); Nói thêm tiêu chí phát âm & độ trôi chảy.
- Thêm 1 dòng disclaimer ngắn ngay cạnh khung nhập điểm AI (`ScoreInput` trong `QuestionBody.tsx`),
  không chỉ ở màn Kết quả, để người dùng thấy ngay lúc nhập điểm chứ không chỉ lúc xem lại.
- Xem lại hiển thị điểm ở chế độ "Nhanh · 30 phút" (`ResultView.tsx` biến `isQuickMock`) có nhất quán
  đơn vị hiển thị (số câu đúng vs thang /50) giữa các kỹ năng không — nếu phát hiện chỗ lẫn lộn đơn
  vị gây khó hiểu, báo rõ cụ thể màn nào trước khi tự sửa (đây là phần cần rà thêm, chưa chắc là lỗi
  rõ ràng như FIX-04/05).
- `check:data` + `build` PASS.

## FIX-07 — 4/16 bộ đề Viết+Nói thật chưa đủ cả 4 Part

**Xác nhận:** đếm trực tiếp `public/data/exams_writing_speaking.json`:

| Đề số | Phần Viết còn thiếu |
| :-: | :--- |
| 6 | Part 1 |
| 7 | Part 4 |
| 8 | Cả 4 Part (Part 1-4) |
| 15 | Part 2 |

Tổng: `w1`=14/16, `w2`=14/16, `w3`=15/16, `w4`=14/16 đề có đủ.

**Yêu cầu fix (AC):**
- Không tự bịa nội dung thiếu (theo nguyên tắc chung của dự án). Báo lại chủ dự án/BA để xác định có
  nguồn gốc (file Word/PDF ở `../Source de thi/`) để bổ sung hay không.
- Trong lúc chờ bổ sung nội dung: đánh dấu rõ các đề thiếu part trong UI (vd nhãn "Đề N (thiếu Part
  X)" ở màn chọn đề Thi thử liên quan đến `exams_writing_speaking.json`) để người dùng/hệ thống không
  vô tình chọn phải đề cụt khi cần đủ 4 part (liên quan `FIX-01`/`FIX-02`, màn Thi thử Đầy đủ/Rút gọn
  đang random 1 đề đủ 4 part qua `fullExam` ở `App.tsx:372` nên về mặt chức năng Thi thử không bị ảnh
  hưởng — việc đánh dấu chủ yếu phục vụ khi luyện tập theo đề lẻ ở màn Viết/Nói thường).
- `check:data` + `build` PASS.

## FIX-08 — Cập nhật `HANDOFF.md` theo đúng hiện trạng

**Xác nhận:** chưa tự đọc lại toàn bộ `HANDOFF.md` trong lượt này; theo báo cáo nguồn, tài liệu vẫn
ghi Reading P4 và Từ vựng "chưa có dữ liệu" và mô tả chế độ Thi thử cũ — đã lỗi thời so với hiện
trạng thật (Reading P4 có 58 bài, Từ vựng có `v1-v4` + "Từ vựng mỗi ngày" 3.179 mục).

**Yêu cầu fix (AC):**
- Đọc lại toàn bộ `HANDOFF.md`, đối chiếu từng mục với `tools/check_data.py` output hiện tại và cấu
  trúc `data.ts`/`public/data/*.json` thật, sửa lại cho khớp 100%.
- Không cần `check:data`/`build` (chỉ đổi tài liệu), nhưng nên làm **sau khi** FIX-01 xong (đổi cấu
  hình Thi thử Đầy đủ) để tài liệu không vừa sửa xong đã lại lỗi thời.

## Kết quả cần báo lại
- Diff từng fix riêng biệt (dễ review độc lập, không gộp chung 1 commit lớn).
- Với FIX-04: số liệu `ffprobe` đối chiếu trước/sau.
- Không tự `git push`.


## Kết quả Codex

- FIX-04: `AudioController` chuyển tốc độ phát thực cùng metadata sang `AudioPlayer`. File chậm thật ở tốc độ 1; fallback tệp thường phát 0,75. `l1_0152_slow.m4a` ffprobe 63,048 giây, cách cũ sẽ báo 84 giây (01:24), bản mới Chrome hiển thị 01:03. Giả lập thiếu file slow: bản thường 46,56 giây / 0,75 = 62,08 giây, hiển thị 01:02. Xử lý lỗi tải, thông báo mất mạng đã kiểm thử.
- FIX-05: Email 1 40–50 từ, ô viết Club hiển thị giới hạn 40–50 và 120–150 từ, nhắc khi vượt giới hạn.
- FIX-06: Rubric Viết/Nói chi tiết theo Candidate Guide, có chú ý register, số từ, nội dung, từ vựng/ ngữ pháp, mạch lạc và phát âm/trôi chảy đối với Nói. Ghi rõ điểm AI ước tính ngay cạnh ô nhập. Bài Nhanh có số câu đúng ở phần tự động và điểm AI /50 riêng; màn hiện tại đã có giải thích đơn vị, giữ cách tính.
- FIX-07: Gắn nhãn thiếu Viết P1 (đề 6), P4 (đề 7), P1–4 (đề 8), P2 (đề 15) tại các nhóm đề. Thi thử Đầy đủ/Rút gọn chỉ dùng đề Viết đủ 4 part; dữ liệu chưa có nguồn đầy đủ của 4 đề được giữ nguyên.
- FIX-08: cập nhật `../HANDOFF.md` theo kho dữ liệu và luồng mới, chuẩn Edge TTS và kết quả Đợt 41.
- check:data, build, test hồi quy PASS; báo cáo `dot39-41/browser.json`.
